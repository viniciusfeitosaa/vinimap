import { PrismaClient, PaymentStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

type PaymentSeed = {
  year: number;
  month: number;
  amountCents: number;
  status: PaymentStatus;
  receivedAt?: Date;
};

function vivaSaudePayments(): PaymentSeed[] {
  const rows: PaymentSeed[] = [];

  // jan–mai/2026: R$ 2.000,00 recebido
  for (let month = 1; month <= 5; month++) {
    rows.push({
      year: 2026,
      month,
      amountCents: 200000,
      status: "recebido",
      receivedAt: new Date(Date.UTC(2026, month - 1, 5)),
    });
  }

  // jun–dez/2026: R$ 2.124,62 previsto
  for (let month = 6; month <= 12; month++) {
    rows.push({
      year: 2026,
      month,
      amountCents: 212462,
      status: "previsto",
    });
  }

  // jan–jul/2027: R$ 2.124,62 previsto
  for (let month = 1; month <= 7; month++) {
    rows.push({
      year: 2027,
      month,
      amountCents: 212462,
      status: "previsto",
    });
  }

  return rows;
}

function evoluirPayments(): PaymentSeed[] {
  return [
    { year: 2026, month: 8, amountCents: 40000, status: "previsto" },
    { year: 2026, month: 9, amountCents: 40000, status: "previsto" },
  ];
}

async function main() {
  const email = process.env.ADMIN_EMAIL ?? "viniciusfeitosa@protonmail.com";
  const password = process.env.ADMIN_PASSWORD ?? "changeme123";
  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.monthlyPayment.deleteMany();
  await prisma.contract.deleteMany();
  await prisma.client.deleteMany();
  await prisma.companyProfile.deleteMany();
  await prisma.user.deleteMany();

  await prisma.user.create({
    data: {
      email,
      name: "Vinicius Feitosa",
      passwordHash,
    },
  });

  await prisma.companyProfile.create({
    data: {
      legalName: "VINICIUS ALVES FEITOSA",
      tradeName: "Vinicius Feitosa — SERVIÇOS EM TI",
      cnpj: "62.282.188/0001-65",
      taxCode: "01.07.01 — Suporte técnico em informática, inclusive instalação",
      serviceDescription: "Realização de cadastros e edição de dados",
    },
  });

  const viva = await prisma.client.create({
    data: { name: "Viva Saúde" },
  });

  const evoluir = await prisma.client.create({
    data: { name: "Evoluir" },
  });

  const vivaContract = await prisma.contract.create({
    data: {
      title: "Suporte e cadastros — Viva Saúde",
      clientId: viva.id,
      startDate: new Date(Date.UTC(2026, 0, 1)),
      endDate: new Date(Date.UTC(2027, 6, 31)),
      baseAmountCents: 212462,
      status: "ativo",
    },
  });

  const evoluirContract = await prisma.contract.create({
    data: {
      title: "Serviços pontuais — Evoluir",
      clientId: evoluir.id,
      startDate: new Date(Date.UTC(2026, 7, 1)),
      endDate: new Date(Date.UTC(2026, 8, 30)),
      baseAmountCents: 40000,
      status: "ativo",
    },
  });

  await prisma.monthlyPayment.createMany({
    data: vivaSaudePayments().map((p) => ({
      contractId: vivaContract.id,
      ...p,
    })),
  });

  await prisma.monthlyPayment.createMany({
    data: evoluirPayments().map((p) => ({
      contractId: evoluirContract.id,
      ...p,
    })),
  });

  console.log("Seed OK:", { admin: email, clients: 2, contracts: 2 });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
