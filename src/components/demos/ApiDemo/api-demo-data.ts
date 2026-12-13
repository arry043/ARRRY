export interface ApiDemoEndpoint {
  id: string;
  method: 'GET' | 'POST';
  path: string;
  summary: string;
  sampleLatency: string;
  statusCode: number;
  statusText: string;
  requestPayload: string | null;
  responsePayload: string;
}

export const apiDemoEndpoints: readonly ApiDemoEndpoint[] = [
  {
    id: 'get-products',
    method: 'GET',
    path: '/api/v1/products',
    summary: 'List active product catalog modules (sample)',
    sampleLatency: '38 ms (sample)',
    statusCode: 200,
    statusText: '200 OK',
    requestPayload: null,
    responsePayload: `{
  "ok": true,
  "sample": true,
  "items": [
    { "id": "prd_01", "name": "Portal Core", "status": "active" },
    { "id": "prd_02", "name": "RAG Search", "status": "active" }
  ]
}`,
  },
  {
    id: 'post-orders',
    method: 'POST',
    path: '/api/v1/orders',
    summary: 'Validate & create a sample order record',
    sampleLatency: '54 ms (sample)',
    statusCode: 201,
    statusText: '201 Created',
    requestPayload: `{
  "customerId": "cus_demo_104",
  "module": "web-platform",
  "priority": "standard"
}`,
    responsePayload: `{
  "ok": true,
  "sample": true,
  "order": {
    "id": "ord_sample_409",
    "validation": "zod_passed",
    "persisted": true
  }
}`,
  },
  {
    id: 'get-users',
    method: 'GET',
    path: '/api/v1/users',
    summary: 'Fetch role-filtered workspace members (sample)',
    sampleLatency: '31 ms (sample)',
    statusCode: 200,
    statusText: '200 OK',
    requestPayload: null,
    responsePayload: `{
  "ok": true,
  "sample": true,
  "users": [
    { "id": "usr_01", "role": "admin", "mfa": true },
    { "id": "usr_02", "role": "reviewer", "mfa": true }
  ]
}`,
  },
] as const;
