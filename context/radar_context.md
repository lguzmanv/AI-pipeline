# Vault Radar self-managed design brief

### **Designing with AI \- rules of engagement**

1. No blind prompts, the agent should have business and product context before starting to solve. Context first, discussion second, solution third.  
2. We should consider multiple solutions and weigh them against each other before committing to a particular direction.   
3. Let’s be ready to change our minds and our approach if we find better solutions along the way.     
4. Any solution and design decision should be traceable back to a JTBD, CUJ, experience, or product or design principle.

***AGENT CONTEXT***

# Business Context

Vault Radar has identified a significant opportunity to accelerate its growth by harmonizing its deployment model with the broader Secure product suite.However, currently Vault Radar is at a misalignment with the GTM strategy with the rest of the secure product line, not due to a lack of features or competitive edge but due to the deployment model. Vault Radar’s SaaS-only deployment model is a non-starter for most of Vault on-prem’s highest-value customers which often belong to regulated industries (finance, government, healthcare) or have low risk appetite and prefer to keep their systems (specially security oriented ones) off of the public internet. In order to align Vault Radar with the rest of the secure product suite, we need to be able to appeal to this organization's buyer by providing a fully on-premise deployment option.

# Market we are trying to capture

## Target market segments

The target market segment for this solution are primarily H4K customers in highly regulated industries like finance, banking, government and healthcare sectors. For this segment, purchasing decisions are dictated by strict compliance mandates, not user preference. So we need to define what compliance regulations are required and ensure they are supported with the Radar on-prem deployment.

**Finance and Banking** 

This segment's demand for on-premise solutions is driven by the need to protect high-value financial data, ensure the integrity of financial reporting, and comply with strict government and industry mandates.

* **Key Regulations:**  
  * **SOX:** This is paramount for any publicly traded company. SOX requires strict internal controls over financial reporting. For our product, this translates into specific IT requirements:  
    * **Access Control:** The system must enforce role-based access controls (RBAC) and multi-factor authentication (MFA) to prevent unauthorized access to financial systems.  
    * **Audit Trails:** We must provide reliable, immutable audit trails to track all modifications to data, ensuring changes are authorized, recorded, and traceable.  
    * **Change Management:** The product must integrate with formal change management procedures (testing, approval, documentation) to ensure our tool doesn't compromise reporting accuracy.  
  * **PCI DSS:** For any entity that stores, processes, or transmits cardholder data. An on-prem solution is often preferred to keep this data entirely within a controlled environment. Key requirements include:  
    * **Data Protection:** Protecting stored account data via strong one-way hashes, truncation, or strong cryptography.  
    * **Transmission Security:** Protecting cardholder data with strong cryptography during transmission over any network.  
    * **Logging and Monitoring:** The system must log and monitor all access to system components and cardholder data.  
  * **Regulatory Bodies:** Compliance with bodies like the SEC, FINRA, and FFIEC is mandatory. These institutions demand stringent governance controls to protect against data breaches, which average almost $6 million for the financial sector.

### **Government and Public Sector**

This segment is driven by national security, data sovereignty, and citizen privacy. They are often legally prohibited from having sensitive data processed by third parties, especially outside the country.

* **Key Regulations:**  
  * **Data Sovereignty:** This is a core driver. These organizations are moving *away* from cloud solutions specifically to protect citizen and government data from access by foreign entities or adversaries. On-premise is often the only way to guarantee data remains within their "walled garden".  
  * **FISMA:** This U.S. law requires federal agencies to implement security programs for their information systems.  
  * **FedRAMP:** This is mandatory for *all* U.S. executive agency cloud deployments. While we are providing an on-prem agent, any hybrid "SaaS control plane" *must* be FedRAMP authorized. FedRAMP uses NIST 800-53 as its foundation but adds cloud-specific controls and requires a rigorous audit by a Third Party Assessment Organization (3PAO).  
  * **NIST SP 800-53:** This is the *catalog* of security and privacy controls that federal systems must implement. Our on-prem solution must be a tool that helps agencies satisfy these controls, specifically around Access Control (AC), Audit and Accountability (AU), Configuration Management (CM), and Incident Response (IR).

### **Healthcare**

The healthcare industry's primary driver is the legal mandate to protect **Protected Health Information (PHI)**.

* **Key Regulations:**  
  * **HITECH Act:** These laws define the standards for protecting sensitive patient data.  
  * **HIPAA:** This rule dictates the specific safeguards required. An on-premise solution is highly attractive as it helps the entity satisfy these safeguards by keeping PHI data in-house. Our product must be architected to support the **Technical Safeguards**:  
    * **Access Control:** Implement policies and procedures to allow access to PHI *only* to authorized persons and software (e.g., unique user IDs, emergency access procedures).  
    * **Audit Controls:** Implement mechanisms to "record and examine activity in information systems" that contain PHI. Our product's logging is a core feature here.  
    * **Integrity Controls:** Ensure that PHI is not "improperly altered or destroyed".  
    * **Authentication:** Implement procedures to "verify that a person or entity seeking access... is the one claimed" (e.g., passwords, PINs).  
    * **Transmission Security:** Protect PHI that is transmitted over an electronic network.

### **Project Overview**

Vault Radar is a tool focused on helping teams find and remediate the most dangerous leaked secrets first. It shifts from a passive findings list to an action-oriented triage workspace designed for operating at scale. It also helps a SecOps admin understand and report on the secret sprawl of their estate \- where secrets exist, how widely they are distributed, which systems accumulate risk, and where ownership or monitoring coverage is weak.

### **Problem Statement**

Secret scanners can detect leaks, but teams still struggle with remediation at scale due to tooling sprawl, team handovers, backlog volume and poor prioritization. The core challenge is attention routing: which findings must be handled now. There is a second operational problem as well: team ownership and handover. Even before a specific incident is escalated, SecOps teams need to understand how secrets are spread across repos, cloud resources, collaboration tools, environments, and teams, because sprawl increases blind spots around exposure, rotation hygiene, and accountability.

#### 

### **Secret Sprawl Management**

Radar is not only a remediation workspace. It is also intended to be a visibility layer for secret sprawl management.

That means helping a SecOps admin answer questions such as:

* Where are secrets concentrated across the estate?  
* Which teams, environments, or systems carry disproportionate secret risk?  
* Which resources are monitored versus unmonitored?  
* Where are there too many active secrets, unclear ownership, or weak revocation hygiene?

In product terms, secret sprawl visibility is the inventory and control-plane side of the experience, while remediation is the response side.

## **Core Personas**

* **The Economic Buyer (CISO/CFO):** This buyer is motivated by quantified financial risk. The sales pitch is a direct comparison: the cost of Radar vs. the $4.88M average cost of a data breach, 86% of which involve stolen credentials.  
* **The Champion/primary user (The Security Team / SecOps):** This is our primary champion, responsible for safeguarding assets and ensuring compliance. Their success is measured by Mean Time to Detect (MTTD) and Mean Time to Remediate (MTTR), which the product's primary UI must serve.  
* **The Infrastructure Owner (Platform Team):** This team owns the deployment of Vault and will likely own the deployment of a Vault Radar as well. They will reject any tool that requires manual deployment or impacts the performance of their critical servers. Their buy-in depends on a solution that is easily deployable, requires minimal operational overhead and can follow industry best practices such as IaC model (Terraform, Helm) and a lightweight, low-impact tool.  
* **The secondary user (The Developer / Remediation Owner):** This persona is responsible for remediating Radar events. They will reject any new process that requires logging into another security dashboard. The solution must integrate into their existing Git workflow, IDE, CLI or collaboration tools whenever possible.

## 

## Design Principles

1. Consider the end-to-end. We should be aware of what happens before users come to radar, and after. Remember we are one aspect of their infrastructure and processes.   
2. Build for scale. Radar should be built to manage the complexities of managing secret sprawl at the enterprise level  
3. 

## Product principles

* Developers should be able to address any Radar finding in my development workflow and Radar will manage communicating to SecOps without me having to interact with Radar GUI   
* Secret lifecycle management and risk prevention look differently across organizations, Radar will provide recommendations following best practice but will allow customers to bring their own perspective and configuration  
* Radar self managed is meant to be used alongside Vault Next and Control Plane. Standalone will be possible but less than ideal

## JTBD and CUJs

#### 

#### ***JTBD(1) When reducing secret sprawl across my organization, I need to be able to remove the existing leaked secrets from my organization’s state so that I can prevent the company from suffering the consequences of a compromised secret***

JTBD 1.1 In order to do that I need to have visibility into what is already leaked and contextual prioritization of risk based on my specific use case 

CUJs

CUJ 1.1.1 As a SecOps, when I get added to the GUI for the first time i need to understand how Radar works

- I can understand what the app does and how to get started  
- I can see a checklist that helps me understand what a successful onboarding looks like  
- I can get unstuck if I get lost during the onboarding process

  1. 

CUJ 1.1.2 \- As a SecOps, I need to perform a first scan.  The steps to conduct a scan are the following:

1. Connect a source:  
   1. Provide auth method/token  
      2. Display what’s available based on authentication  
      3. Determine WHAT they want to scan and HOW  
      4. What do we know about each data source  
         1. Is this a single org or a server?  
            1. We might need some LIMITED concept of hierarchy  
         2. Cloud or on-prem  
         3. How many resources / how many we can see  
         4. Vendor   
         5. Type of data source  
            1. Git server  
            2. Github  
               1. Tags  
            3. Chat server  
            4. Database  
            5. ( . . . )  
         6.   
      5. What do we know about each repo  
         1. Last activity  
         2. How big / size  
         3. When repo was created  
         4. When repo was last updated  
         5. Visibility  
         6. Owner info  
         7. Name  
         8. Tags  
      6. HOW to scan  
         1. Reconciliation scan  
            1. How often  
         2. Commit scan  
2. Connect a secret manager  
3. At least 1 playbook put in place

CUJ 1.1.3 \- As a SecOps, I can determine what matters to me for triage and prioritization of risks

- Select which resources are most important to me so that I can triage better  
  - Radar can offer suggestions as well  
    - Select specific resource that will have highest priority  
- Select which secret types are most important to me so that I can triage better  
  - **Variables that can affect priority**  
    - Correlation to specific cluster can change the severity of the event  
    - Age of the secret  can change the severity of the event  
- Configure ignore rules (Global)  
- Configure severity overwrites (Global)  
- Configure custom expressions(Global)  
- I can setup playbooks for the data source

CUJ 1.1.4 \- As a SecOps, I can determine what to correlate

- Select secret manager type (MVP: Vault Self Managed)  
- Provide credentials with the right access level to that data source (the access level would determine the type of connection)  
- Select namespaces to index

**JTBD 1.2 I can see existing risks and what needs attention the most**

CUJs 1.2.1  As a SecOps I can see my overall risk score

- **Variables that affect  overall risk score**  
  - Activeness  
    - Active  
      - Unknown  
      - Inactive  
    - Visibility (new categories)   
      - Private   
      - Public (accessible to the public internet)  
    - Time the secret was found  
      - Date of commit  
    - Duplication/blast radius  
      - Amount of times the secret value was found  
    - Correlated with a secret manager  
- I can see the list of items that need my attention first and actionable recommendations  
- I can review the list and make (and add) groups based on metadata

JTBD 1.3 I can roll out playbooks to help define user behavior, and ensure compliance with legal/regulatory/security requirements

CUJs  
CUJ 1.3.1As a SecOps:

- I can see a list of recommended playbooks out of the box  
- I can configure an out of the box one  
- I create one playbooks  
- I can determine the scope for the playbooks (provide name)  
- I can determine user behavior and assign actions. Action type s:  
  - Fire a webhook (out going integration)  
  - Determine a remediation guidance link  
  - Determine a Vault location  
  - Create automatic import workflow  
  - Determine ownership rule  
- I can see all my playbooks  
- I can determine which one take priority

#### JTBD(2) When managing a secret sprawl reduction program, I need to be able to monitor and report on the overall program as well as be able to improve processes to help to improve the program so that I can improve risk profile overtime

JTBD 2.1 I can report to CISO and CTO on secret sprawl

**How to “certify compliance”?**

* SOC2 required GRC teams to certify no leaked secrets and proper monitoring.  
* Also time to detection and time to resolution for every leaked secret  
* ISO 27001 requires CI/CD scanning (with blocking rules) rolled out as part of SDLC  
* PCI requires no credentials leaked  
* NIST SSDF requires monitoring schedule and confirmation that all repos are being scanned  
* GDPR requires confirmation that a secret was revoked

CUJs  
CUJ 2.1.1 \- As a SecOps, I can report how compliant my organization is to the CISO

- *How many resources are being monitored and when was the last successful reconciliation scan (or commit scans enough)?*  
  - *Reconcilliation Scan is scheduled every 30 for monitored resources*  
- *How many Active secrets still exist in my estate/environment/deployment*  
  - ***Consolidate into one view***   
    - *Total number and split into…*  
    - *Active*  
    - *Inactive*  
    - *Have they been revoked and….(which ones were active vs not)*  
    - *And how long they took to revoke*  
        
- *Have all active secrets found by Radar been revoked? and how long did it take to revoke?*  
- I can share the report internally by exporting via PDF  
  - **Purpose:**   
    - Am I compliant: Showing what is being scanned, how often, outcome of scans  
    - If and when secrets are leaked: Adequate and time sensitive resolution  
    - There’s specific requirements: SOC2, PCI, and GDPR  
  - 

CUJ 2.1.2 \- As a CISO, I can see how my organization is reducing secret sprawl overtime

- I can see my overall risk score changing overtime   
- I can see the amount of unresolved events becoming less overtime  
  - \[Needs PM/UX discovery\] Multiple secret findings may be grouped into one event, still TBD  
    - 1 event could be all the instance a secret was found  
    - Imagine: 1 secret value is found 20 times, but it’s consolidated into one event/finding  
- I can see how many secrets were introduced in the last 30 days  
- I can see MTTR changes (mean time to remediate)

JTBD 2.2 I can ensure proper configuration

CUJs  
CUJ 2.2.1 \- As a SecOps, I can see the following under one page: 

- I can see the scan queue  
- I can see the outcome of every scan  
  - Number of new events created  
  - \[Needs PM/UX discovery\] Number of events resolved, TBD  
    - **Exists today, but not straightforward**  
- I can see how many of the total resources are being scanned  
- I can see the scheduled intervals for scanning   
  - TBD on if this is a list of scans or a list of resources with next scheduled scan interval  
- I can rerun scans  
- I can see index queue  
- I can see the outcome of every index  
  - Whether or not index scan succeeded or failed  
- I can see all ignore rules, severity overwrites and customer expressions enabled in my tenant  
- \[Needs PM/UX discovery\] I can see any priority preferences set by me

JTBD 2.3 I can assess how to improve my risk overtime

CUJs

CUJ 2.3.1 \- As a SecOps:

- CUJ 2.3.1.1  \[Needs PM/UX discovery\] I can see my overall risk score changing overtime  
- CUJ 2.3.1.2 I can see how many secrets were introduced in the last 30 days  
- CUJ 2.3.1.3 I can see events broken down by status overtime and broken down by resource  
- CUJ 2.3.1.4 I can see Events broken down by major risk factors  
- CUJ 2.3.1.5 Amount of successful webhooks sent

CUJ 2.3.2 As a SecOps, I can triage individual events:

- CUJ 2.3.2.1 I can see individual event status  
- CUJ 2.3.2.2 I can see the remediation progress overtime

#### JTBD(3) When reducing secret sprawl across my organization, I need to be able to roll out processes that can help prevent secrets from becoming leaked in the first place so that I can ensure a secure secret lifecycle over time

JTBD 3.1 I can create a policy that enforces developer flow

CUJs  
CUJ 3.1.1 \- As a SecOps:

- I can upload results from CLI scans

—--