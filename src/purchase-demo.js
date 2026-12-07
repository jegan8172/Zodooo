export const requestId = 'PR-1042'
export const purchaseStages = [
  { title: 'Purchase request', role: 'Operations', status: 'Draft', detail: 'Request 24 shelving units for the Dubai warehouse.' },
  { title: 'Budget check', role: 'Finance', status: 'Within budget', detail: 'Check the AED 4,800 order against the purchasing budget.' },
  { title: 'Manager approval', role: 'Manager', status: 'Approved', detail: 'Review the quantity and cost before releasing the request.' },
  { title: 'Stock allocation', role: 'Inventory', status: 'Reserved', detail: 'Reserve all 24 units against the approved request.' },
  { title: 'Dispatch queue', role: 'Warehouse', status: 'Ready to fulfil', detail: 'Send the approved items to the warehouse picking queue.' },
  { title: 'Delivery record', role: 'Operations', status: 'Delivered', detail: 'Record receipt and close the original purchase request.' },
]

export function stageImage(stage, index) {
  const progress = purchaseStages.map((_, i) =>
    '<rect x="' + (72 + i * 93) + '" y="317" width="84" height="8" rx="4" fill="' + (i <= index ? '#7244cf' : '#ddd5eb') + '"/>').join('')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 400">
    <rect width="700" height="400" fill="#e6e0ef"/><rect x="32" y="26" width="636" height="348" rx="18" fill="#fffaf6"/>
    <g font-family="Arial,sans-serif" fill="#281e36"><text x="72" y="82" font-size="19">Zodooo  /  Workflow demo</text>
    <text x="72" y="147" font-size="42" font-weight="bold">${stage.title}</text>
    <text x="72" y="188" font-size="22">${requestId}  ·  Dubai warehouse</text>
    <path d="M72 210H628" stroke="#dbd3df"/><text x="72" y="251" font-size="19">${stage.role}</text>
    <text x="628" y="251" text-anchor="end" font-size="22" fill="#6236ad">${stage.status}</text>
    <text x="72" y="290" font-size="18">24 shelving units  ·  AED 4,800</text></g>${progress}</svg>`
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
}
