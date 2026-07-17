"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { AuthError } from "next-auth";
import { z } from "zod";
import { ContractStatus, PaymentStatus } from "@prisma/client";
import { auth, signIn, signOut } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { parseBRLToCents } from "@/lib/money";

async function requireUser() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }
  return session;
}

function safeCallbackUrl(value: string): string {
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  return "/painel";
}

export async function loginAction(formData: FormData): Promise<void> {
  const email = String(formData.get("email") ?? "").toLowerCase().trim();
  const password = String(formData.get("password") ?? "");
  const callbackUrl = safeCallbackUrl(String(formData.get("callbackUrl") ?? "/painel"));

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: callbackUrl,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      redirect("/login?error=CredentialsSignin");
    }
    throw error;
  }
}

export async function logoutAction(): Promise<void> {
  await signOut({ redirectTo: "/login" });
}

const clientSchema = z.object({
  name: z.string().min(2, "Nome obrigatório"),
  notes: z.string().optional(),
});

export async function createClientAction(formData: FormData): Promise<void> {
  await requireUser();
  const parsed = clientSchema.safeParse({
    name: formData.get("name"),
    notes: formData.get("notes") || undefined,
  });
  if (!parsed.success) return;

  await prisma.client.create({
    data: {
      name: parsed.data.name.trim(),
      notes: parsed.data.notes?.trim() || null,
    },
  });
  revalidatePath("/clientes");
  revalidatePath("/contratos");
  revalidatePath("/painel");
}

export async function updateClientAction(formData: FormData): Promise<void> {
  await requireUser();
  const id = String(formData.get("id") ?? "");
  const parsed = clientSchema.safeParse({
    name: formData.get("name"),
    notes: formData.get("notes") || undefined,
  });
  if (!id || !parsed.success) return;

  await prisma.client.update({
    where: { id },
    data: {
      name: parsed.data.name.trim(),
      notes: parsed.data.notes?.trim() || null,
    },
  });
  revalidatePath("/clientes");
  revalidatePath("/contratos");
}

export async function deleteClientAction(formData: FormData): Promise<void> {
  await requireUser();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  await prisma.client.delete({ where: { id } });
  revalidatePath("/clientes");
  revalidatePath("/contratos");
  revalidatePath("/painel");
}

const contractSchema = z.object({
  title: z.string().min(2),
  clientId: z.string().min(1),
  baseAmount: z.string().min(1),
  status: z.enum(["ativo", "encerrado"]),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  notes: z.string().optional(),
});

export async function createContractAction(formData: FormData): Promise<void> {
  await requireUser();
  const parsed = contractSchema.safeParse({
    title: formData.get("title"),
    clientId: formData.get("clientId"),
    baseAmount: formData.get("baseAmount"),
    status: formData.get("status") ?? "ativo",
    startDate: formData.get("startDate") || undefined,
    endDate: formData.get("endDate") || undefined,
    notes: formData.get("notes") || undefined,
  });
  if (!parsed.success) return;

  let baseAmountCents: number;
  try {
    baseAmountCents = parseBRLToCents(parsed.data.baseAmount);
  } catch {
    return;
  }

  const contract = await prisma.contract.create({
    data: {
      title: parsed.data.title.trim(),
      clientId: parsed.data.clientId,
      baseAmountCents,
      status: parsed.data.status as ContractStatus,
      startDate: parsed.data.startDate ? new Date(parsed.data.startDate) : null,
      endDate: parsed.data.endDate ? new Date(parsed.data.endDate) : null,
      notes: parsed.data.notes?.trim() || null,
    },
  });

  revalidatePath("/contratos");
  revalidatePath("/painel");
  redirect(`/contratos/${contract.id}`);
}

export async function updateContractAction(formData: FormData): Promise<void> {
  await requireUser();
  const id = String(formData.get("id") ?? "");
  const parsed = contractSchema.safeParse({
    title: formData.get("title"),
    clientId: formData.get("clientId"),
    baseAmount: formData.get("baseAmount"),
    status: formData.get("status") ?? "ativo",
    startDate: formData.get("startDate") || undefined,
    endDate: formData.get("endDate") || undefined,
    notes: formData.get("notes") || undefined,
  });
  if (!id || !parsed.success) return;

  let baseAmountCents: number;
  try {
    baseAmountCents = parseBRLToCents(parsed.data.baseAmount);
  } catch {
    return;
  }

  await prisma.contract.update({
    where: { id },
    data: {
      title: parsed.data.title.trim(),
      clientId: parsed.data.clientId,
      baseAmountCents,
      status: parsed.data.status as ContractStatus,
      startDate: parsed.data.startDate ? new Date(parsed.data.startDate) : null,
      endDate: parsed.data.endDate ? new Date(parsed.data.endDate) : null,
      notes: parsed.data.notes?.trim() || null,
    },
  });

  revalidatePath("/contratos");
  revalidatePath(`/contratos/${id}`);
  revalidatePath("/painel");
}

export async function deleteContractAction(formData: FormData): Promise<void> {
  await requireUser();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  await prisma.contract.delete({ where: { id } });
  revalidatePath("/contratos");
  revalidatePath("/painel");
  redirect("/contratos");
}

const paymentSchema = z.object({
  contractId: z.string().min(1),
  year: z.coerce.number().int().min(2000).max(2100),
  month: z.coerce.number().int().min(1).max(12),
  amount: z.string().min(1),
  status: z.enum(["previsto", "recebido", "atrasado"]),
});

export async function upsertPaymentAction(formData: FormData): Promise<void> {
  await requireUser();
  const id = String(formData.get("id") ?? "");
  const parsed = paymentSchema.safeParse({
    contractId: formData.get("contractId"),
    year: formData.get("year"),
    month: formData.get("month"),
    amount: formData.get("amount"),
    status: formData.get("status") ?? "previsto",
  });
  if (!parsed.success) return;

  let amountCents: number;
  try {
    amountCents = parseBRLToCents(parsed.data.amount);
  } catch {
    return;
  }

  const status = parsed.data.status as PaymentStatus;
  const receivedAt = status === "recebido" ? new Date() : null;

  if (id) {
    await prisma.monthlyPayment.update({
      where: { id },
      data: {
        year: parsed.data.year,
        month: parsed.data.month,
        amountCents,
        status,
        receivedAt: status === "recebido" ? receivedAt : null,
      },
    });
  } else {
    await prisma.monthlyPayment.create({
      data: {
        contractId: parsed.data.contractId,
        year: parsed.data.year,
        month: parsed.data.month,
        amountCents,
        status,
        receivedAt,
      },
    });
  }

  revalidatePath(`/contratos/${parsed.data.contractId}`);
  revalidatePath("/painel");
}

export async function markPaymentReceivedAction(formData: FormData): Promise<void> {
  await requireUser();
  const id = String(formData.get("id") ?? "");
  const contractId = String(formData.get("contractId") ?? "");
  if (!id) return;

  await prisma.monthlyPayment.update({
    where: { id },
    data: {
      status: "recebido",
      receivedAt: new Date(),
    },
  });

  revalidatePath(`/contratos/${contractId}`);
  revalidatePath("/painel");
}

export async function deletePaymentAction(formData: FormData): Promise<void> {
  await requireUser();
  const id = String(formData.get("id") ?? "");
  const contractId = String(formData.get("contractId") ?? "");
  if (!id) return;
  await prisma.monthlyPayment.delete({ where: { id } });
  revalidatePath(`/contratos/${contractId}`);
  revalidatePath("/painel");
}

const profileSchema = z.object({
  legalName: z.string().min(2),
  tradeName: z.string().optional(),
  cnpj: z.string().min(14),
  taxCode: z.string().min(2),
  serviceDescription: z.string().min(2),
});

export async function updateCompanyProfileAction(formData: FormData): Promise<void> {
  await requireUser();
  const id = String(formData.get("id") ?? "");
  const parsed = profileSchema.safeParse({
    legalName: formData.get("legalName"),
    tradeName: formData.get("tradeName") || undefined,
    cnpj: formData.get("cnpj"),
    taxCode: formData.get("taxCode"),
    serviceDescription: formData.get("serviceDescription"),
  });
  if (!id || !parsed.success) return;

  await prisma.companyProfile.update({
    where: { id },
    data: {
      legalName: parsed.data.legalName.trim(),
      tradeName: parsed.data.tradeName?.trim() || null,
      cnpj: parsed.data.cnpj.trim(),
      taxCode: parsed.data.taxCode.trim(),
      serviceDescription: parsed.data.serviceDescription.trim(),
    },
  });

  revalidatePath("/perfil");
  revalidatePath("/painel");
}
