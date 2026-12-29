export function calculateEstimatedFee(items) {
  const total = items.reduce((sum, item) => {
    const weight = Number(item.estimatedWeightKg) || 0;
    const price = Number(item.unitPrice) || 0;
    return sum + weight * price;
  }, 0);
  return Number(total.toFixed(2));
}

export function calculateFinalFee(items) {
  const total = items.reduce((sum, item) => {
    const weight = Number(item.actualWeightKg) || 0;
    const price = Number(item.unitPrice) || 0;
    return sum + weight * price;
  }, 0);
  return Number(total.toFixed(2));
}
