# Product Surface Map: HashiCorp Vault

A lightweight inventory of Vault UI surfaces and how they connect. Used by the solution-generation skill to check whether a proposed solution creates gaps or conflicts outside the immediate scope.

This is not a design spec. It describes what exists, not what it should be.

---

## How to Read This

Each surface has:
- **Purpose** - what a user accomplishes here in one line
- **Accessed by** - which personas realistically land here
- **Preceded by** - what surface or flow leads a user here
- **Followed by** - where users go after
- **Adjacent surfaces** - surfaces that share data, context, or state with this one
- **Key objects** - the main data objects shown or manipulated

---

## Surfaces

### Cluster Overview
**Purpose**: Landing page for an HCP Vault Dedicated cluster - health, status, and orientation at a glance.
**Accessed by**: Administrator, Infrequent Overseer, Governance & Compliance Owner
**Preceded by**: HCP Platform cluster list
**Followed by**: Secrets Engines list, Auth Methods list, or Audit Logs
**Adjacent surfaces**: All surfaces - this is the entry point
**Key objects**: Cluster, seal status, node health, version, namespace, audit log status

---

### Secrets Engines List
**Purpose**: View all mounted secrets engines and their paths.
**Accessed by**: Administrator, Secret Consumer, Governance & Compliance Owner
**Preceded by**: Cluster Overview
**Followed by**: Individual secrets engine detail (KV, PKI, Transit, Database, etc.)
**Adjacent surfaces**: Policies (controls what engines are accessible), Namespaces
**Key objects**: Engine mounts, mount paths, engine types

---

### KV Secrets Engine (v1 / v2)
**Purpose**: Read, write, and manage static secrets at key-value paths.
**Accessed by**: Secret Consumer, Administrator
**Preceded by**: Secrets Engines List
**Followed by**: Secret detail view, version history (v2 only)
**Adjacent surfaces**: Policies (determines read/write access per path), Leases
**Key objects**: Secret paths, secret values, versions (v2), metadata

---

### PKI Secrets Engine
**Purpose**: Configure certificate authorities and issue X.509 certificates.
**Accessed by**: Administrator, CI/CD Integrator
**Preceded by**: Secrets Engines List
**Followed by**: Role configuration, certificate issuance
**Adjacent surfaces**: Auth Methods (determines who can request certs), Leases
**Key objects**: CA certificates, roles, issued certificates, TTLs

---

### Database Secrets Engine
**Purpose**: Configure dynamic credential generation for databases.
**Accessed by**: Administrator, CI/CD Integrator
**Preceded by**: Secrets Engines List
**Followed by**: Role configuration, credential generation
**Adjacent surfaces**: Leases (dynamic credentials have TTLs), Policies
**Key objects**: Database connections, roles, dynamic credentials, TTLs

---

### Auth Methods List
**Purpose**: View and manage all configured authentication methods.
**Accessed by**: Administrator, CI/CD Integrator, Governance & Compliance Owner
**Preceded by**: Cluster Overview
**Followed by**: Individual auth method configuration (AppRole, OIDC, Kubernetes, etc.)
**Adjacent surfaces**: Policies (auth methods produce tokens; tokens have policies), Tokens
**Key objects**: Auth method mounts, mount paths, method types

---

### AppRole Auth Method
**Purpose**: Configure machine-to-machine authentication for CI/CD pipelines.
**Accessed by**: Administrator, CI/CD Integrator
**Preceded by**: Auth Methods List
**Followed by**: Role ID / Secret ID retrieval, pipeline configuration
**Adjacent surfaces**: Policies (AppRole tokens have attached policies), Tokens
**Key objects**: Roles, Role IDs, Secret IDs, token TTLs, policies

---

### Policies List
**Purpose**: View and manage HCL access control policies.
**Accessed by**: Administrator, Governance & Compliance Owner
**Preceded by**: Cluster Overview or Auth Methods
**Followed by**: Policy detail / editor
**Adjacent surfaces**: Auth Methods (policies are attached to tokens), Secrets Engines (paths in policies map to engine mounts)
**Key objects**: Policy names, HCL policy documents, path permissions

---

### Tokens
**Purpose**: View, create, and revoke tokens.
**Accessed by**: Administrator, Governance & Compliance Owner
**Preceded by**: Cluster Overview or Policies
**Followed by**: Token detail, token revocation
**Adjacent surfaces**: Policies (tokens have attached policies), Leases (tokens have TTLs), Auth Methods (auth methods produce tokens)
**Key objects**: Tokens, TTLs, attached policies, accessor IDs, token types (service / batch)

---

### Leases
**Purpose**: View and manage active leases on dynamic secrets.
**Accessed by**: Administrator, Governance & Compliance Owner
**Preceded by**: Cluster Overview or Secrets Engine detail
**Followed by**: Lease renewal or revocation
**Adjacent surfaces**: Database Secrets Engine, PKI, AWS/Azure/GCP engines (all produce leased secrets)
**Key objects**: Lease IDs, TTLs, renewable status, associated secret paths

---

### Audit Logs
**Purpose**: View the audit trail - every request and response Vault has handled.
**Accessed by**: Governance & Compliance Owner, Administrator
**Preceded by**: Cluster Overview
**Followed by**: Log export or external SIEM integration
**Adjacent surfaces**: Policies (audit log shows policy decisions), Tokens (audit log shows which token made each request)
**Key objects**: Log entries, request/response pairs, token accessors, timestamps

---

### Namespaces (Enterprise / HCP)
**Purpose**: Manage tenant isolation boundaries within a cluster.
**Accessed by**: Administrator
**Preceded by**: Cluster Overview
**Followed by**: Namespace-scoped Secrets Engines and Auth Methods
**Adjacent surfaces**: All surfaces (namespaces scope everything)
**Key objects**: Namespace paths, child namespaces, namespace-scoped policies

---

## Surface Relationship Map

```
HCP Platform
    |
    v
Cluster Overview
    |
    +---> Secrets Engines List
    |         |
    |         +---> KV Engine
    |         +---> PKI Engine
    |         +---> Database Engine
    |         +---> Transit Engine
    |         +---> AWS/Azure/GCP Engines
    |
    +---> Auth Methods List
    |         |
    |         +---> AppRole
    |         +---> OIDC / JWT
    |         +---> Kubernetes
    |
    +---> Policies
    +---> Tokens
    +---> Leases
    +---> Audit Logs
    +---> Namespaces
```

---

## Notes for Solution Generation

- **Policies are the connective tissue.** Almost every surface is shaped by policy. A solution that changes what users can see or do must account for policy propagation.
- **Leases are the temporal layer.** Any solution involving dynamic secrets must account for TTLs, renewal, and revocation across surfaces.
- **The cluster overview is the control room.** Changes to health, status, or operational state surface here first. Solutions that affect cluster state should consider what the overview communicates.
- **Machine users dominate.** Most Vault traffic is automated. Solutions that introduce UI-only patterns without API/CLI equivalents create gaps for the CI/CD Integrator and automation use cases.
