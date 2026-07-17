import { PaymentStatus } from "@prisma/client";

const styles: Record<PaymentStatus, string> = {
  recebido: "bg-[rgba(31,107,69,0.12)] text-vf-success",
  previsto: "bg-[rgba(11,58,110,0.1)] text-vf-blue",
  atrasado: "bg-[rgba(139,46,46,0.12)] text-vf-danger",
};

const labels: Record<PaymentStatus, string> = {
  recebido: "Recebido",
  previsto: "Previsto",
  atrasado: "Atrasado",
};

export function StatusBadge({ status }: { status: PaymentStatus }) {
  return (
    <span className={`inline-flex px-2 py-1 text-xs font-semibold tracking-wide ${styles[status]}`}>
      {labels[status]}
    </span>
  );
}
