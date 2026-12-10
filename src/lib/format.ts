export function formatVND(amount: number): string {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function goalLabel(goal: string): string {
  switch (goal) {
    case "BULK":
      return "Tăng cân - Tăng cơ";
    case "CUT":
      return "Giảm cân - Giảm mỡ";
    case "CONTEST_PREP":
      return "Thi đấu chuyên nghiệp";
    default:
      return goal;
  }
}
