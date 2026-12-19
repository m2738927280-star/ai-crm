// 精确计算预算总和（不四舍五入，支持任意长的小数）
export function sumExactBudgets(list) {
  const nums = list.map(c => {
    const match = String(c.budget).match(/^\s*(\d+(?:\.\d+)?)/);
    return match ? match[1] : '0';
  });

  let maxDec = 0;
  nums.forEach(n => {
    const dec = n.split('.')[1];
    if (dec && dec.length > maxDec) maxDec = dec.length;
  });

  let total = 0n;
  nums.forEach(n => {
    const [intPart, decPart = ''] = n.split('.');
    const padded = intPart + decPart.padEnd(maxDec, '0');
    total += BigInt(padded);
  });

  if (maxDec === 0) return total.toString();
  const str = total.toString().padStart(maxDec + 1, '0');
  const intRes = str.slice(0, -maxDec);
  const decRes = str.slice(-maxDec).replace(/0+$/, '');
  return decRes ? `${intRes}.${decRes}` : intRes;
}
