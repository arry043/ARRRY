export function renderReplyTemplate(
  template: string,
  vars: {
    clientName: string;
    firstName: string;
    serviceName: string;
    queryReference: string;
    ownerName?: string;
    websiteUrl?: string;
  },
): string {
  const map: Record<string, string> = {
    '{{client_name}}': vars.clientName,
    '{{first_name}}': vars.firstName,
    '{{service_name}}': vars.serviceName,
    '{{query_reference}}': vars.queryReference,
    '{{owner_name}}': vars.ownerName ?? 'Mohd Arif Ansari',
    '{{website_url}}': vars.websiteUrl ?? 'https://arrry.in',
  };
  let output = template;
  for (const [token, value] of Object.entries(map)) {
    output = output.split(token).join(value);
  }
  return output;
}
