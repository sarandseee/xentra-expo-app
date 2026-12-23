# Employee identity and company membership

CompanyScreen calls AppContext.resolveEmployment after demo sign-in. The demo directory belongs to that signed-in session and accepts only the public sample identifier. The company switcher reuses its linked identity. Clock history is scoped to the selected company. Reloading or signing out clears demo memberships.

## Java API contract

When real authentication is available, construct createApiDirectory with an HTTPS API base and a function returning the signed-in user's short-lived access token. Hydrate the session from the authenticated profile, including only maskedFIN if an identifier is already linked.

POST /me/employments/resolve accepts either company_id or company_name, and fin_number only for initial linking. Respond with { employee: { name, email, phone, address, maskedFIN, employeeId, role, department, manager, company: { id, name } } }. Return Cache-Control: no-store. Do not return raw FIN in any response or put it in URLs, logs, analytics, or client persistence.

Use one canonical person row with a unique keyed HMAC of normalized fin_number as the lookup index. Keep the HMAC secret in server key management. Use an internal person ID for references. If retention of the full number is required, encrypt it separately with managed keys and restrict decryption. Maintain distinct employment rows with a unique (person_id, company_id) constraint and company-specific role, manager and employee number.

Authenticate first. Bind first-time FIN claims only after independent identity verification. A matching number alone cannot authorize access to an existing profile. Resolve subsequent requests through the authenticated account's verified person link. Resolve company names against verified organizations; require disambiguation or onboarding for unrecognized names. Require an approved invitation or verified membership before returning data or activating a new employment. Reject unauthorized and unresolved requests without revealing whether another person's record exists. Transactionally upsert the verified identity and approved membership so retries do not duplicate records. Reuse permitted personal details only; restrict documents, banking, payroll and attendance queries to authorized scope.

The local adapter simulates approved memberships for testing. These production controls require backend implementation. Confirm the organization's lawful collection purpose and retention period before enabling real identifiers. Format checking uses the requested F/G/S/T scope; checksum checking is optional and disabled for the supplied demo examples.
