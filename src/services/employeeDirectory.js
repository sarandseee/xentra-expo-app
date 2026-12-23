import { maskFIN, normalizeFIN, validateSingaporeFIN } from './fin';

export const companies = [
  { id: 'dort', name: 'Dort Asia Pte ltd', industry: 'Information Technology' },
  { id: 'apple', name: 'Apple Inc', industry: 'Product & Software' },
];

// Only a synthetic identity belonging to the signed-in demo account is available.
const demoFIN = 'G1234567X';
export function createDemoDirectory(account) {
  const people = new Map([[demoFIN, { name: account.name, email: account.email,
    photoUri: account.photoUri, phone: account.phone, address: account.address }]]);
  const memberships = new Map();
  let linkedFIN;
  return {
    async resolve({ companyId, companyName, fin_number }) {
      const key = linkedFIN ?? normalizeFIN(fin_number);
      const person = people.get(key);
      if (!person) throw new Error('Use the sample FIN G1234567X for this demo account.');
      const listed = companies.find(item => item.id === companyId);
      const name = listed?.name ?? companyName?.trim();
      if (!name || (companyId && !listed)) throw new Error('Choose a company or enter its name.');
      const company = listed ?? companies.find(item => item.name.toLowerCase() === name.toLowerCase())
        ?? { id: 'custom:' + name.toLowerCase(), name };
      if (!memberships.has(company.id)) {
        memberships.set(company.id, {
          ...person, employeeId: company.id === 'dort' ? account.employeeId : 'DEMO-' + (memberships.size + 1),
          role: company.id === 'dort' ? account.role : 'Employee',
          department: company.id === 'dort' ? account.department : 'Unassigned',
          manager: company.id === 'dort' ? account.manager : 'Unassigned',
          maskedFIN: maskFIN(key), company,
        });
      }
      linkedFIN = key;
      return memberships.get(company.id);
    },
  };
}

// Adapter for the future Java service. Supply a verified session's access token.
export function createApiDirectory(baseUrl, getAccessToken) {
  if (!/^https:\/\//i.test(baseUrl)) throw new Error('Employee lookup requires HTTPS.');
  return {
    async resolve({ companyId, companyName, fin_number }) {
      const token = await getAccessToken();
      if (!token) throw new Error('Please sign in again.');
      const body = companyId ? { company_id: companyId } : { company_name: companyName.trim() };
      if (fin_number) {
        if (!validateSingaporeFIN(fin_number)) throw new Error('Check your FIN format.');
        body.fin_number = normalizeFIN(fin_number);
      }
      const response = await fetch(baseUrl.replace(/\/$/, '') + '/me/employments/resolve', {
        method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (!response.ok) throw new Error('Unable to link this employment. Contact your administrator.');
      const { employee } = await response.json();
      if (!employee?.company?.id || !/^[FGST]\*{4}\d{3}[A-Z]$/.test(employee.maskedFIN))
        throw new Error('Invalid employee response.');
      const { name, email, phone, address, employeeId, role, department, manager, maskedFIN, company } = employee;
      return { name, email, phone, address, employeeId, role, department, manager, maskedFIN,
        company: { id: company.id, name: company.name } };
    },
  };
}
