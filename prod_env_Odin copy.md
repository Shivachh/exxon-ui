# Odin Threat Modeling

**Application Name:**     AppReg-EMAssist-Prod-UI

**Application ID:**       6efa914a-3817-4367-bfff-f7cffa8af384

**Application Category:** Web Application

**Erebor Check:**         a7532bd5fb7df34829583047d2c9525ae881d56afa1525fceeb6ba7f5f079d14

---

## Instructions

This section covers how to interact with `Odin.md`.

### Completing a Security Task

When you complete a security task, you can mark it as complete by replacing the white space in the square brackets with an `✓`, like this:

Replace `- [ ]` with `- [x]`

### Adding Comments

You should add information about what you did to complete the task. To do so, add your text after the `>COMMENTS:` in the same line.

>Comments: The XYZ app is using OIDC for auth...

It is also possible to add bullet points, for that, hit enter after `>COMMENTS:` and in the line below type another angle bracket followed by `*`:

>Comments: We followed these steps to restrict the TLS ciphers:
>
>* Enabled FrontDoor on the App Service

---

## Checklist

### ACCESS CONTROL
#### General Access Control Security Requirements
- [ ]  Permissions should be denied by default, using a whitelist approach to explicitly grant access rather than a blacklist approach.
>COMMENTS: 

- [ ]  Implement a principle of least privilege, granting users only the permissions necessary to perform their business functions.
>COMMENTS: 

- [ ]  Clear documentation of access control rules is essential to prevent authorization flaws, especially in complex systems with multiple roles and hierarchies.
>COMMENTS: 

- [ ]  Access control must be enforced on all requests, including those initiated by server-side redirects, and should be managed in a secure server environment.
>COMMENTS: 

- [ ] Access control should be integrated into data layer queries, and rate limiting should be applied to manage request volumes.
>COMMENTS: 

- [ ] Validate user roles and permissions for each request, rejecting any that lack a legitimate business purpose.
>COMMENTS: 

#### Other Access Control Considerations Requirements
- [ ] Administrative interfaces should implement strong multi-factor authentication to prevent unauthorized access.
>COMMENTS: 

- [ ]  Directory browsing should be disabled unless explicitly needed, and applications must prevent the disclosure of sensitive file or directory metadata to protect against unauthorized information exposure.
>COMMENTS: 

- [ ]  Applications, additional authorization methods, such as step-up or adaptive authentication, should be used for lower-value systems, while high-value applications may require segregation of duties to enhance anti-fraud controls based on risk assessments.
>COMMENTS: 

- [ ]  These measures help ensure robust security and integrity of sensitive systems.
>COMMENTS: 

### ARCHITECTURE, DESIGN AND THREAT MODELING
#### Cryptographic Architectural Requirements
- [ ]  Require that consumers of cryptographic services protect key material and other sensitive secrets using secure key vaults or API-based alternatives to enhance security.
>COMMENTS: 

- [ ]  Ensure that all cryptographic keys and passwords are replaceable and part of a well-defined process for re-encrypting sensitive data. Establish an explicit policy for managing cryptographic keys that adheres to recognized standards, such as NIST SP 800-57.
>COMMENTS: 

- [ ]  Limit the use of symmetric keys, passwords, or API secrets generated or shared with clients to low-risk scenarios, such as encrypting local storage or temporary uses. Treat sharing secrets with clients as equivalent to clear-text exposure, ensuring appropriate architectural considerations are in place.
>COMMENTS: 

#### Mobile arhitecture Requirements
- [ ] The mobile app architecture should incorporates robust security measures, including centralized controls and a comprehensive threat model to identify potential risks and countermeasures.
>COMMENTS: 

- [ ] Ensure compliance with privacy regulations, implementing mechanisms for enforcing updates, and managing cryptographic keys according to established standards are crucial.
>COMMENTS: 

- [ ] Security should be integrated throughout the software development lifecycle, with a clear policy for responsible disclosure and the identification of sensitive data.
>COMMENTS: 

#### Business Logic Architectural Requirements
- [ ] Ensure that all high-value business logic flows, including authentication, session management, and access control, are thread-safe and resistant to time-of-check and time-of-use race conditions.
>COMMENTS: 

- [ ]  Maintain clear definitions and documentation for all application components, detailing the business or security functions they provide to ensure transparency and facilitate security assessments.
>COMMENTS: 

- [ ]  Verify that these critical business logic flows do not share unsynchronized state to prevent potential vulnerabilities.
>COMMENTS: 

#### Configuration Architectural Requirements
- [ ]  Ensure that application deployments adequately sandbox, containerize, or isolate components at the network level to protect against attacks, particularly during sensitive operations like deserialization. When deploying binaries to untrusted devices, utilize binary signatures, trusted connections, and verified endpoints.
>COMMENTS: 

- [ ]  Maintain segregation of components with differing trust levels through well-defined security controls, such as firewall rules and API gateways, and ensure that all application components operate under unique, low-privilege operating system accounts to minimize risk.
>COMMENTS: 

- [ ]  Implement a build pipeline that includes automated steps for secure deployment verification, warns of outdated or insecure components, and avoids the use of unsupported or deprecated client-side technologies.
>COMMENTS: 

#### Secure File Upload Architectural Requirements
- [ ]  Ensure that user-uploaded files, when displayed or downloaded from the application, are served using octet stream downloads or from an unrelated domain, such as a cloud storage bucket. This practice helps mitigate risks associated with direct access to uploaded files.
>COMMENTS: 

- [ ]  Store user-uploaded files outside of the web root to prevent direct access via the web server, enhancing overall security by limiting exposure to potential threats.
>COMMENTS: 

- [ ]  Implement a robust Content Security Policy (CSP) to reduce the risk of cross-site scripting (XSS) and other attacks that could exploit vulnerabilities in uploaded files.
>COMMENTS: 

#### Malicious Software Architectural Requirements
- [ ]  Verify that a source code control system is in use, with procedures to ensure that check-ins are accompanied by issues or change tickets. The source code control system should have access control and identifiable users to allow traceability of any changes.
>COMMENTS: 

### AUTHENTICATION
#### SAML Security Requirements
- [ ] Validate the timestamp provided in the parent tag properly and verify the signature provided by the service provider appropriately.
>COMMENTS: 

- [ ] Ensure that you validate the signature provided in the SAML assertion against the certificate/key you have received in the metadata, and not against the key provided in the SAML assertion itself.
>COMMENTS: 

- [ ] Check if both the SAML assertion and its parent tag are signed by the other service provider.
>COMMENTS: 

#### General Authentication Security Requirements
- [ ]  Given that APIs often expose endpoints handling object identifiers, it’s crucial to implement object-level authorization checks in every function that accesses a data source based on user input. This addresses the risk of broken object-level authorization (API1:2019).
>COMMENTS: 

- [ ] The application informs users of all sensitive activities related to their accounts, allowing them to view device lists and contextual information (like IP address and location) and to block specific devices if necessary.
>COMMENTS: 

- [ ]   Default service credentials must not be used in production or non-production cloud/hosted environments to enhance security.
>COMMENTS: 

- [ ]  Ensure that authentication mechanisms are correctly implemented to prevent attackers from compromising authentication tokens or exploiting flaws to assume other users’ identities. This is vital for maintaining overall API security (API2:2019).
>COMMENTS: 

- [ ]   With multiple components (like microservices), each component must authenticate every connection with others also standalone services (e.g., SQL Server, Redis) must be configured to require authentication.
>COMMENTS: 

- [ ]  Source code must not include production credentials in the source code to prevent unauthorized access.
>COMMENTS: 

#### Single or Multi Factor One Time Verifier Requirements
- [ ] Implement measures to log and reject any reused time-based OTPs during their validity period, sending secure notifications to the device holder. Additionally, ensure that each time-based OTP can only be used once and has a defined lifetime before expiration.
>COMMENTS: 

- [ ] Ensure that physical single-factor OTP generators can be revoked in case of theft or loss, with immediate effect across all logged-in sessions, regardless of location.
>COMMENTS: 

- [ ] Use approved cryptographic algorithms for the generation, seeding, and verification of OTPs, and protect symmetric keys with secure methods, such as hardware security modules.
>COMMENTS: 

#### Credential Storage Requirements
- [ ] Store passwords in a manner that is resistant to offline attacks by salting and hashing them with a secure, one-way function. This process should involve unique salts for each password to minimize the risk of collisions.
>COMMENTS: 

- [ ]  Implement a key derivation function that uses a secret salt known only to the verifier, generated with a secure random bit generator. This salt should be stored separately from hashed passwords to enhance security.
>COMMENTS: 

- [ ] Ensure that each password has a unique salt of sufficient length to further protect against attacks, with both the salt and the resulting hash stored securely.
>COMMENTS: 

#### Authentication and Session Management Requirements
- [ ]  Stateful session management, randomly generated session identifiers are used to authenticate client requests without transmitting user credentials. In the case of stateless token-based authentication, the server issues a securely signed token.
>COMMENTS: 

- [ ]  Existing sessions are terminated at the remote endpoint when the user logs out, ensuring that unauthorized access is prevented.
>COMMENTS: 

- [ ] Webservice applications must utilize Azure Active Directory (AAD) or ExxonMobil approved IDP to Authorize-issued OAuth 2 access tokens for secure authentication.
>COMMENTS: 

#### Look-up Secret Verifier Requirements
- [ ] Ensure the security of lookup secrets, it’s essential that they are resistant to offline attacks, meaning they should not contain predictable values.
>COMMENTS: 

- [ ] Secrets should possess a high level of randomness or they should be salted with a unique random salt and hashed using a secure one-way hashing algorithm to enhance their security.
>COMMENTS: 

- [ ] Each lookup secret must be designed for single-use only, preventing reuse and potential exploitation.
>COMMENTS: 

#### Single Sign On (SSO) Security Requirements
- [ ] Component Security: Ensure that all components of the SSO system are secured against vulnerabilities to protect user identities and data.
>COMMENTS: 

- [ ] Session Timeouts: Enforce session timeouts to enhance security by automatically logging users out after a period of inactivity.
>COMMENTS: 

- [ ] Identity Directory Accuracy: Regularly verify the accuracy of the identity directory to ensure that user information is up-to-date and reliable.
>COMMENTS: 

- [ ] Device Restrictions: Implement restrictions on the devices that users can utilize for SSO to minimize the risk of unauthorized access.
>COMMENTS: 

- [ ] Modern Authentication Protocols: Utilize modern authentication protocols, such as SAML, to facilitate secure and efficient identity management.
>COMMENTS: 

#### Cryptographic Software and Devices Verifier Requirements
- [ ] Ensure that only approved cryptographic algorithms are utilized for the generation, seeding, and verification processes to maintain strong security standards.
>COMMENTS: 

- [ ] Verify that cryptographic keys used in verification are stored securely, protected against unauthorized disclosure, and utilize secure storage solutions such as Trusted Platform Modules (TPM), Hardware Security Modules (HSM), or operating system services designed for secure key management.
>COMMENTS: 

- [ ] Confirm that the challenge nonce length and is statistically unique or unique over the lifetime of the cryptographic device to prevent replay attacks and enhance security.
>COMMENTS: 

#### JSON Web-Token Security Requirements
- [ ]  Returning JSON responses must ensure that the outer JSON element is an object, not an array, to maintain consistency in response formats.
>COMMENTS: 

- [ ]  Must reject any authentication attempts using a JWT returning a 403 Forbidden error code.
>COMMENTS: 

- [ ]  Ensure that all HTML entities in JSON REST responses are properly escaped using JSON’s \u encoding, and that JSON control characters within strings are also escaped to prevent parsing issues.
>COMMENTS: 

- [ ]   Validate the JWT’s “Audience” (aud) field to ensure the token is intended for the API, check the “Not Before” (nbf) and “Expiration Time” (exp) fields for validity relative to the current time, and verify any JWT provided as an OAuth bearer token with each request to confirm its legitimacy.
>COMMENTS: 

#### Out of Band Verifier Requirements
- [ ] Ensure robust security for out-of-band authenticators, organizations should not offer clear text methods like SMS or PSTN by default; instead, they should prioritize stronger alternatives such as push notifications.
>COMMENTS: 

- [ ] The initial authentication code must be generated using a secure random number generator and communication between the out-of-band authenticator and verifier should occur over a secure, independent channel.
>COMMENTS: 

#### Mobile apps authentication Requirements
- [ ] If biometric authentication is used, it is based on unlocking a keychain or keystore rather than a simple true/false API response, ensuring a more secure implementation.
>COMMENTS: 

- [ ] The remote endpoint implements mechanisms to prevent excessive credential submissions, reducing the risk of brute-force attacks.
>COMMENTS: 

- [ ] Two-Factor Authentication (2FA): A second factor of authentication is consistently enforced at the remote endpoint, enhancing security beyond just passwords.
>COMMENTS: 

#### Service Authentication Requirements
- [ ] Ensure that passwords, API keys, and integration secrets are managed securely and are not included in source code or stored in repositories. Use secure storage solutions like software key stores, hardware trusted platform modules (TPM), or hardware security modules (HSM) to protect these credentials from offline attacks.
>COMMENTS: 

- [ ] Store passwords and sensitive information with adequate protection to prevent offline recovery attacks, including unauthorized local system access.
>COMMENTS: 

### BUSINESS LOGIC
### CODE QUALITY
#### Mobile app code Quality Requirements
- [ ]  Identify all third-party components, including libraries and frameworks, and regularly check them for known vulnerabilities.
>COMMENTS: 

- [ ]  The app should catch and handle possible exceptions gracefully to maintain stability and security.
>COMMENTS: 

- [ ]  Implement error handling logic that denies access by default, enhancing security controls.
>COMMENTS: 

- [ ]  In unmanaged code, ensure that memory is allocated, freed, and used securely to prevent vulnerabilities.
>COMMENTS: 

- [ ]  Eliminate any debugging or developer assistance code, such as test code, backdoors, and hidden settings. The app should not log verbose errors or debugging messages.
>COMMENTS: 

- [ ]  Utilize free security features provided by the toolchain, such as byte-code minification, stack protection, Position Independent Executables (PIE) support, and automatic reference counting.
>COMMENTS: 

- [ ]  Build the app in release mode with appropriate settings for a production environment, ensuring it is non-debuggable.
>COMMENTS: 

#### Low code Custom Coding requirements
- [ ] Using custom coding and/or connectors use of SAST and DAST tools is a must if applicable
>COMMENTS: 

### COMMUNICATIONS
#### General Communication Strategy Requirements
- [ ] Sensitive data(e.g.:JSON) should be tokenized in situations where direct access is unnecessary, minimizing the risk of data exposure.
>COMMENTS: 

- [ ] Implement controls is a must to secure non-public traffic across various networks and establish mechanisms, such as cryptographic nonces, to defend against replay and brute force attacks.
>COMMENTS: 

- [ ] Ensure effective asset management as it is crucial to maintain comprehensive and up-to-date documentation of all endpoints, along with an inventory of hosts and deployed  versions to manage deprecated versions and prevent exposure of debug endpoints.
>COMMENTS: 

#### Communications Security Requirements
- [ ]  Use TLS certificates signed by a public certificate authority (CA) and must not have expired certificates.
>COMMENTS: 

- [ ] Use Online Certificate Status Protocol (OCSP) if the technology stack and certificate authority allow it
>COMMENTS: 

- [ ]  Use an approved TLS configuration or implement additional security measures for communications which should cover key lenght, allowed cipher suites and disable any cipher suites that use insecure algorithms or hashes, including DES, 3DES, RC4, IDEA, and MD5.
>COMMENTS: 

- [ ] If feasible, configure APIs to use HSTS(HTTP Strict Transport Security) , ensuring that all content is served over HTTPS without exceptions.
>COMMENTS: 

- [ ] Must not revert to unencrypted HTTP if an HTTPS connection cannot be established
>COMMENTS: 

### CONFIGURATION
#### Validate HTTP Request Header Requirements
- [ ]  Configure the application server to accept only the HTTP methods that are necessary for the application or API, including handling pre-flight OPTIONS requests appropriately.
>COMMENTS: 

- [ ]  Implement a strict whitelist for the Access-Control-Allow-Origin header in Cross-Origin Resource Sharing (CORS) settings, ensuring that only trusted domains are allowed and that "null" origins are not supported.
>COMMENTS: 

- [ ]  Ensure that any HTTP headers added by trusted proxies or Single Sign-On (SSO) devices, such as bearer tokens, are authenticated by the application to prevent unauthorized access.
>COMMENTS: 

#### Build requirements
- [ ]  The application, its configuration, and all dependencies must be capable of being redeployed using automated scripts, based on a documented and tested runbook, or restored from backups in a timely manner.
>COMMENTS: 

- [ ]  The application build and deployment processes should be secure and repeatable, utilizing CI/CD automation, automated configuration management, and deployment scripts.
>COMMENTS: 

- [ ]  Authorized administrators must be able to verify the integrity of all security-relevant configurations to detect any tampering.
>COMMENTS: 

- [ ]  Ensure that server configurations are hardened according to the recommendations of the application server and frameworks in use.
>COMMENTS: 

- [ ]  Configure compiler flags to enable all available buffer overflow protections and warnings, including stack randomization and data execution prevention. The build process should break if unsafe operations, such as unsafe pointers or format strings, are detected.
>COMMENTS: 

#### Unintended Security Disclosure Requirements
- [ ]  Configure error messages from the web or application server and framework to provide user-actionable, customized responses. This helps prevent unintended security disclosures while guiding users effectively.
>COMMENTS: 

- [ ]  Verify that HTTP headers and responses do not expose detailed version information of system components. This reduces the risk of attackers exploiting known vulnerabilities in specific versions.
>COMMENTS: 

- [ ]  Ensure that debug modes for the application framework, web server, and application server are disabled in production. This eliminates debug features, developer consoles, and potential security disclosures.
>COMMENTS: 

#### Dependency requirements
- [ ]  Reduce the attack surface by sandboxing or encapsulating third-party libraries, exposing only the necessary functionality to the application.
>COMMENTS: 

- [ ]  Ensure that all unnecessary features, documentation, sample applications, and default configurations are removed to minimize potential attack vectors.
>COMMENTS: 

- [ ]  If application assets (like JavaScript libraries or CSS stylesheets) are hosted externally on a CDN, implement Subresource Integrity (SRI) to validate the integrity of these assets.
>COMMENTS: 

- [ ]  Maintain a comprehensive inventory catalog of all third-party libraries in use to track dependencies and vulnerabilities.
>COMMENTS: 

- [ ]  Verify that all components are up to date, ideally using a dependency checker during the build or compile process.
>COMMENTS: 

- [ ]  Ensure that all third-party components are sourced from predefined, trusted, and continually maintained repositories.
>COMMENTS: 

#### HTTP Security Headers Requirements
- [ ]  Secure header should be implemented : Cache-Control, Content-Security-Policy (CSP), Strict-Transport-Security (HSTS), X-Content-Type-Options, X-Frame-Options, X-XSS-Protection
>COMMENTS: 

- [ ]  Headers should be removed: Exepect-CT, Feature-Policy, Pragma, Public-Key-Pins
>COMMENTS: 

- [ ]  Please refer and comply with SSG http header checks https://github.com/EMOrg-Prd/Heimdall/blob/main/docs/checks.md
>COMMENTS: 

- [ ]  Unsafe headers that should be resticed on directive: Access-Control-Allow-Origin, Content-Security-Policy
>COMMENTS: 

- [ ]  OWASP Secure Header Project created a list of headers that should be removed from your application. Refer to the list here. Headers from the list should not be returned by your server. They risked the disclosure of technical information about your application.
>COMMENTS: 

- [ ]  Optional secure header if they are used : Clear-Site-Data, Cross-Origin-Embedder-Policy (COEP), Cross-Origin-Opener-Policy (COOP), Cross-Origin-Resource-Policy (CORP), Referrer-Policy, X-Permitted-Cross-Domain-Policies
>COMMENTS: 

### CONTAINERS
#### Storage requirements
- [ ]  Ensure that a suitable and tested data storage driver is utilized to guarantee the replication and availability of application data.
>COMMENTS: 

- [ ]  Confirm that persistent data is never stored directly inside a container. Instead, it should be stored on a corresponding volume or mount point to maintain data integrity.
>COMMENTS: 

- [ ]  Verify that a production-ready storage backend is in use to support the demands of your applications.
>COMMENTS: 

- [ ] Verify that the image storage backend is redundant and located in a secured network zone to enhance availability and security.
>COMMENTS: 

- [ ] Implement a well-defined backup strategy to ensure that persistent data is regularly backed up. Additionally, test the restore process to confirm that data can be recovered effectively.
>COMMENTS: 

#### Disaster requirements
- [ ]  Verify that the restoration of the infrastructure is also automated, documented, and regularly tested to facilitate quick recovery in case of issues.
>COMMENTS: 

- [ ]  Ensure that regular backups of UCP, DTR, and Swarm are performed, with a minimum frequency of once a week.
>COMMENTS: 

- [ ]  Verify that an on-failure restart policy is enabled for each container to automatically restart them in case of failures.
>COMMENTS: 

- [ ]  Ensure that upgrades and downgrades of both the basic infrastructure and the Docker Engine are automated, documented, and regularly tested to maintain system integrity and performance.
>COMMENTS: 

- [ ]  The recovery process for individual applications and services should be automated, well-documented, and regularly tested to ensure effectiveness.
>COMMENTS: 

#### Logging Monitoring requirements
- [ ]  Ensure that Docker's health checking functionality is utilized for all containers, and that their status is actively monitored to detect issues early.
>COMMENTS: 

- [ ]  Regularly monitor the storage backend to ensure it is functioning correctly and efficiently.
>COMMENTS: 

- [ ]  Monitor resource usage at both the node and container levels to identify potential bottlenecks or issues.
>COMMENTS: 

- [ ]  In production environments, confirm that the log level of container platform is set to info to balance detail and performance.
>COMMENTS: 

- [ ]  Verify that all logs are transferred to and stored in a central location for easier access and analysis.
>COMMENTS: 

#### General Containers security requirements
- [ ]  Ensure that only the required software packages are installed in images to reduce the attack surface.
>COMMENTS: 

- [ ]  Ensure that Dockerfiles use the COPY directive instead of the ADD directive unless the source is fully trusted, to avoid unintended behavior.
>COMMENTS: 

- [ ]  Verify that exposed services, are either restricted to fully trusted systems or require authentication to access.
>COMMENTS: 

- [ ]  Confirm that all base images are explicitly specified using their hash instead of just the name and tag, ensuring integrity and consistency.
>COMMENTS: 

#### Secrets and Keys requirements
- [ ] Verify that sensitive information, such as API keys and passwords, is never included in any configuration files
>COMMENTS: 

- [ ] Verify that secrets, such as cryptographic keys and passwords, are managed securely using a secret management solution rather than being exposed via environment variables.
>COMMENTS: 

- [ ] Ensure that a Role-Based Access Control (RBAC) model is in place to manage access control effectively.
>COMMENTS: 

#### Orchestration Management requirements
- [ ]  Ensure that only containers with the same level of exposure (e.g., Internet-facing) are deployed on the same node.
>COMMENTS: 

- [ ]  Ensure that containers that are no longer needed are deleted to free up resources and maintain a clean environment.
>COMMENTS: 

- [ ] Confirm that predefined labels are used to properly identify and manage all resources, facilitating organization and governance.
>COMMENTS: 

#### Infrastructure Verification Requirements
- [ ]  Document the entire infrastructure, including nodes, networks, and containers, ideally through automated processes.
>COMMENTS: 

- [ ]  Clearly define the overall architecture and design, including networking both inside and outside the container solution.
>COMMENTS: 

- [ ]  Standalone AKS and EKS requires architectural endorsement, Openshift container platform should be used  and can be used in most cloud platform offerings and on-premise
>COMMENTS: 

#### Container Image requirements
- [ ]  Do not deploy images from public repositories like Docker Hub and all images must come from internal repositories that contain vetted images.
>COMMENTS: 

- [ ]  Enable garbage collection on image registries and ensure it runs regularly to manage storage and remove unused images.
>COMMENTS: 

- [ ]  Ensure that all images undergo regular automated security scans. Images should be pulled into on-premise or managed cloud environments. For disconnected cloud environments, utilize built-in security scanning features of AWS or Azure container registries.
>COMMENTS: 

- [ ]  Images pulled into the ExxonMobil environment must undergo a security scan this can request a scan by visiting goto/ssgrequest and selecting ‘Container Image Import.’
>COMMENTS: 

- [ ]  Containers must always be created based on the most recent corresponding image rather than relying on local caches.
>COMMENTS: 

- [ ]  All images should use specific tags, with only the production/master branch allowed to use the default _latest tag.
>COMMENTS: 

#### Network requirements
- [ ]  Ensure that load balancing features are activated, such as DNS Round Robin or virtual IPs (VIP), to distribute traffic effectively.
>COMMENTS: 

- [ ]  Verify that encryption is enabled for communication between containers or nodes on the overlay network to protect data in transit.
>COMMENTS: 

- [ ]  Run only the necessary services on the network and open only the required ports.
>COMMENTS: 

- [ ]  Verify configuration to prevent network communication between different containers by default.
>COMMENTS: 

- [ ]  Verify that the used subnets do not overlap with other subnets (e.g., overlay networks) to prevent routing conflicts.
>COMMENTS: 

- [ ]  Each application (or service) should be assigned at least one separate, isolated overlay network to ensure Layer 3 segmentation, enhancing security and performance.
>COMMENTS: 

- [ ]  Verify that published ports are assigned to specific network interfaces of a node and that they are limited to the necessary minimum to reduce exposure.
>COMMENTS: 

- [ ]  Implement authentication protocols for end-user communications to prevent spear phishing and spoofing, using SPF, DKIM, and DMARC.
>COMMENTS: 

- [ ]  Activate only those network interfaces that are required (wired, wireless, Bluetooth, etc.).
>COMMENTS: 

### CRYPTOGRAPHY
#### Secret Management requirements
- [ ] Avoid storing enterprise user passwords in nonvolatile storage.
>COMMENTS: 

- [ ] Protect memorized secrets using a password hash algorithm.
>COMMENTS: 

- [ ] Must not require arbitrary password changes, store passwords in nonvolatile storage, or truncate memorized secrets. 
>COMMENTS: 

- [ ] Use a secrets management solution like a key vault for creating, storing, and managing secrets.
>COMMENTS: 

- [ ] Display a password-strength meter for user-chosen memorized secrets.
>COMMENTS: 

- [ ] Impose a maximum length limit on memorized secrets, allowing at least 64 characters.
>COMMENTS: 

- [ ] Require users to enter old memorized secrets for changes.
>COMMENTS: 

- [ ] Ensure key material is not exposed to the application, using an isolated security module for cryptographic operations.
>COMMENTS: 

- [ ] Do not require arbitrary changes to memorized secrets.
>COMMENTS: 

- [ ] Do not truncate memorized secrets; evaluate the entire secret or reject if too long.
>COMMENTS: 

- [ ] Store a Boolean "password_compromised" value with the user's password hash for credential changes.
>COMMENTS: 

- [ ] Allow all printable ASCII characters and spaces in memorized secrets.
>COMMENTS: 

- [ ] Ensure user-set memorized secrets are at least 8 characters, and random API-generated secrets at least 6 characters.
>COMMENTS: 

- [ ] Validate newly changed user passwords against specific criteria.
>COMMENTS: 

- [ ] Memorized secrets must allow all printable ASCII characters, including spaces and impose a maximum length limit of at least 64 characters, protect with a password hash, require old passwords for changes, enforce minimum length requirements and character set and visual feedback on password complexity for the user.
>COMMENTS: 

#### One Time Password security requirements
- [ ] Only use approver CSPRNG to generate OTP seed and prevent reuse even in unsuccess auth attempts
>COMMENTS: 

- [ ] Recommended to use the Time-Based One-Time Password (TOTP) algorithm for OTP authentication over the older HMAC-Based One-Time Password (HOTP) algorithm or proprietary alternatives
>COMMENTS: 

#### Mobile apps Cryptography Requirements
- [ ] Very app uses secure random number generation and proven cryptographic primitives configured according to industry best practices.
>COMMENTS: 

- [ ] Avoids deprecated algorithms, hardcoded keys and reuse of cryptographic keys for multiple purposes.
>COMMENTS: 

### DATA PROTECTION
#### General Data Protection Security Requirements
- [ ] Follow company defined data retention periods and set up backup plan on high value data
>COMMENTS: 

- [ ] Sensitive data should only be collected, retained if there's a justified business reason, and should avoid exposing all object properties to prevent excessive data exposure.
>COMMENTS: 

#### General Server Side Data Protection requirements
- [ ] Design webservice to the minimum number of system possible access consider company MPI guidelines. https://ishareteam1.na.xom.com/sites/SSHE002/Security/SitePages/MPI.aspx
>COMMENTS: 

- [ ] Webservices and infrastructure component caches/RAM on sensitive data should be avoided or provide adequate protection and must encrypt RESTRICTED data at-rest, in-transit, and in-memory.
>COMMENTS: 

- [ ] Binding client-provided data to models without proper filtering can lead to Mass Assignment, allowing attackers to get awareness and modify unauthorized properties.
>COMMENTS: 

#### Data Storage and Privacy Requirements
- [ ] Use system credential storage for sensitive data and ensure it is not exposed through the user interface.
>COMMENTS: 

- [ ] Encrypt locally stored sensitive data using hardware-backed keys.
>COMMENTS: 

- [ ] Clear sensitive data from views when the app is in the background and wipe local storage after failed authentication attempts.
>COMMENTS: 

- [ ] Educate users about PII processing and enforce device security policies.
>COMMENTS: 

- [ ] Avoid storing sensitive data locally; retrieve it from remote endpoints and keep it in memory only as needed.
>COMMENTS: 

- [ ] Disable keyboard cache for sensitive data inputs.
>COMMENTS: 

- [ ] Prevent exposure of sensitive data via IPC mechanisms, application logs, or backups.
>COMMENTS: 

### ERROR HANDLING AND LOGGING
#### Log Processing Requirements
- [ ] Log all access control decisions, including failed ones, with relevant metadata for security investigations.
>COMMENTS: 

- [ ] Log all authentication decisions without storing sensitive session identifiers or passwords, including relevant metadata for security investigations.
>COMMENTS: 

#### Monitoring Alerts Requirements
- [ ] Ensure any external API service components operate in environments with performance monitoring and alerts
>COMMENTS: 

### FILE AND RESOURCES
#### File Storage Requirements
- [ ] Store files from untrusted sources outside the web root with limited permissions and strong validation.
>COMMENTS: 

- [ ] Scan files from untrusted sources with antivirus scanners to prevent malicious content uploads.
>COMMENTS: 

#### File Download Requirements
- [ ] Ensure direct requests to uploaded files are never executed as HTML/JavaScript content.
>COMMENTS: 

- [ ] Configure the web tier to serve only specific file extensions to prevent information and source code leakage, blocking unnecessary file types like backups, temporary files, and compressed files.
>COMMENTS: 

#### SSRF Protection Requirements
- [ ] Configure the web or application server with a whitelist of resources or systems it can send requests to or load data/files from.
>COMMENTS: 

#### File Execution Requirements
- [ ] Prevent path traversal by not using user-submitted filename metadata directly with system or framework filesystems.
>COMMENTS: 

- [ ] Validate or ignore user-submitted filename metadata to prevent remote file inclusion (RFI) and local file inclusion (LFI).
>COMMENTS: 

- [ ] Do not use untrusted file metadata directly with system APIs or libraries to prevent OS command injection.
>COMMENTS: 

- [ ] Protect against reflective file download (RFD) by validating or ignoring user-submitted filenames and setting appropriate headers.
>COMMENTS: 

- [ ] Avoid including and executing functionality from untrusted sources.
>COMMENTS: 

#### File and Resources Security requirements
- [ ] Serve non-public files through a web service or signed download link, not direct links.
>COMMENTS: 

- [ ] Generate filenames for uploaded files instead of using external filenames.
>COMMENTS: 

- [ ] Store newly uploaded files in an inaccessible location until validated.
>COMMENTS: 

- [ ] Use third-party malware scanners to scan uploaded files.
>COMMENTS: 

- [ ] Validate that uploaded files match expected formats and their file extensions.
>COMMENTS: 

### GRAPHQL SECURITY
#### GraphQL and other Web Service Data Layer Security Requirements
- [ ] Use query whitelisting, depth limiting, and amount limiting to prevent DoS from expensive, nested queries. For advanced scenarios, use query cost analysis.
>COMMENTS: 

- [ ] Implement authorization logic at the business logic layer rather than the GraphQL layer.
>COMMENTS: 

### INPUT VALIDATION, SANITIZATION AND ENCODING
#### General Validation Security Requirements
- [ ] Validate redirect URLs against a whitelist of known-safe locations.
>COMMENTS: 

- [ ] Ensure all data in requests (parameters, cookies, headers, URLs) is validated on a whitelist-based criteria on a trusted system and free of malicious input.
>COMMENTS: 

- [ ] Prevent SSRF attacks by validating externally supplied URLs against a whitelist and avoiding non-matching URLs.
>COMMENTS: 

#### Input Validation and output encoding requirements
- [ ] Include a cryptographic signature with any language-serialized object.
>COMMENTS: 

- [ ] Use parameterized queries, stored procedures, ORM frameworks, or DB-specific encoding for queries with external input.
>COMMENTS: 

- [ ] Normalize all input based on a pre-defined Unicode normalization form or reject non-normalized input.
>COMMENTS: 

- [ ] Normalize Unicode strings before sending them to other systems or storing them.
>COMMENTS: 

- [ ] Avoid language-specific serialization like Java's built-in serialization.
>COMMENTS: 

- [ ] Specify a character set for each request and input source.
>COMMENTS: 

- [ ] Encode or sanitize HTML output and use pre-existing libraries for HTML sanitization.
>COMMENTS: 

- [ ] Sanitize user input before passing it over IMAP, POP3, or SMTP protocols.
>COMMENTS: 

- [ ] Reject requests with input that does not meet validation rules.
>COMMENTS: 

#### XML-Specific Validation and Encoding requirements
- [ ] Sanitize or encode input from external systems before inserting it into XML responses, files, or databases.
>COMMENTS: 

- [ ] Prevent injection flaws by ensuring untrusted data is not sent to interpreters without proper validation.
>COMMENTS: 

- [ ] Disable loading DTDs when parsing XML input or use a whitelist of known-safe DTDs.
>COMMENTS: 

- [ ] Use parameterized XPath queries or escape input before adding it to XPath queries.
>COMMENTS: 

#### Memory, String, and Unmanaged Code Requirements
- [ ] Dereferences a pointer that it expects to be valid but is NULL.	
>COMMENTS: 

- [ ] Ensure format strings are constant and do not take potentially hostile input.
>COMMENTS: 

- [ ] Incorrectly reusing freed memory, leading to invalid operations when the original pointer references a location within newly allocated memory.
>COMMENTS: 

- [ ] Accesses memory outside the buffer's boundaries, potentially affecting other variables, data structures, or internal program data.
>COMMENTS: 

- [ ] Utilize memory-safe string operations, safer memory copy, and pointer arithmetic to detect or prevent stack, buffer, or heap overflows.
>COMMENTS: 

- [ ] Consider write, read operations that could cause memory corruption attempting to access out of range locations
>COMMENTS: 

- [ ] Use sign, range, and input validation techniques to prevent integer overflows.
>COMMENTS: 

#### Deserialization Prevention Requirements
- [ ] Use JSON.parse for parsing JSON in browsers or JavaScript-based backends, avoiding eval().
>COMMENTS: 

- [ ] Avoid or protect deserialization of untrusted data in custom code and third-party libraries (e.g., JSON, XML, YAML parsers).
>COMMENTS: 

- [ ] Use integrity checks or encryption for serialized objects to prevent hostile object creation or data tampering.
>COMMENTS: 

- [ ] Restrict XML parsers to the most restrictive configuration and disable unsafe features like resolving external entities to prevent XXE.
>COMMENTS: 

### IOT SECURITY
#### Physical Security requirements
- [ ] Require authentication for debug interfaces or ports.
>COMMENTS: 

- [ ] Make device circuitry tamper-resistant (e.g., epoxy chips, resin encapsulation).
>COMMENTS: 

- [ ] Ensure no backdoors or hidden entry points.
>COMMENTS: 

- [ ] Incorporate hardware security features (e.g., security chips, coprocessors).
>COMMENTS: 

- [ ] Ensure device can recover after a power outage.
>COMMENTS: 

- [ ] Use a unique physical identifier for device distinction.
>COMMENTS: 

- [ ] Disable unnecessary physical interfaces or ports.
>COMMENTS: 

- [ ] Restrict direct access to administrative capabilities.
>COMMENTS: 

- [ ] Validate device root of trust boot process and monitor for anomalies.
>COMMENTS: 

#### Secure Coding Guidelines requirements
- [ ] Avoid deploying debug versions of code; exclude unnecessary files.
>COMMENTS: 

- [ ] Prevent injection by separating untrusted data from commands and queries.
>COMMENTS: 

- [ ] Cryptographically sign code and implement run-time protection and secure execution monitoring.
>COMMENTS: 

- [ ] Sanitize input in web applications using URL or HTML encoding.
>COMMENTS: 

- [ ] Handle errors gracefully without revealing sensitive information.
>COMMENTS: 

- [ ] Do not hard-code credentials; store them securely and ensure they are updateable.
>COMMENTS: 

- [ ] Validate all data transferred over interfaces (e.g., Data Type, Length, Format).
>COMMENTS: 

- [ ] Use static code analyzers like Erebor to test for vulnerabilities.
>COMMENTS: 

- [ ] Test web interfaces for XSS, SQLi, and CSRF vulnerabilities using tools like Heimdall.
>COMMENTS: 

- [ ] Use patched libraries and third-party components; utilize tools like Nexus.
>COMMENTS: 

#### Network Connections requirements
- [ ] Authenticate every incoming connection to ensure legitimacy.
>COMMENTS: 

- [ ] Use authentication protocols for end-user communications to prevent spearphishing and spoofing, implementing SPF, DKIM, and DMARC.
>COMMENTS: 

- [ ] Use trusted TLS certificates for server connections, rejecting untrusted certificates.
>COMMENTS: 

- [ ] Never exchange credentials in clear text or over weak solutions and provide encryption options, such as enabling AES-256.
>COMMENTS: 

- [ ] Fully encrypt user sessions on IoT support websites using HTTPS and HSTS.
>COMMENTS: 

- [ ] Disable old versions of SSL and TLS protocols, using the latest version of TLS as the preferred cipher suite.
>COMMENTS: 

- [ ] Activate only necessary network interfaces, only required network services and open only necessary ports.
>COMMENTS: 

#### Data Protection requirements
- [ ] Do not store personal, sensitive, or user credential data in plain text in any storage.
>COMMENTS: 

- [ ] Follow privacy by design principles, ensuring personal data is collected and processed fairly and lawfully with the data subject's consent.
>COMMENTS: 

- [ ] Provide the capability to erase all personal, sensitive, and user credential data when the device is no longer used or being disposed of.
>COMMENTS: 

- [ ] Encrypt regulated private data at rest, including PII, sensitive personal information, or data subject to regulations like the EU's GDPR.
>COMMENTS: 

- [ ] Ensure only authorized personnel have access to users' personal data.
>COMMENTS: 

#### Credential Management requirements
- [ ] Implement 2-factor authentication for accessing sensitive data.
>COMMENTS: 

- [ ] Use hardware secure storage for critical sensitive data.
>COMMENTS: 

- [ ] Store credentials or encryption keys in secure modules like SAM, TPM, HSM, or trusted key stores.
>COMMENTS: 

- [ ] Keep device IDs and authentication keys secure, even after deployment.
>COMMENTS: 

- [ ] Follow good password management practices, including allowing complex passwords and securing password transmission.
>COMMENTS: 

- [ ] Use unique certificates for each device and manage them carefully, including secure updates and revocation.
>COMMENTS: 

- [ ] Ensure a factory reset fully removes all user data and credentials.
>COMMENTS: 

- [ ] Use a secrets management solution to securely handle secrets. ITPA, keyvault, secret manager
>COMMENTS: 

#### Device Secure Boot requirements
- [ ] Ensure each boot stage completes successfully before proceeding to the next.
>COMMENTS: 

- [ ] Utilize hardware-based tamper-resistant capabilities (e.g., SAM, TPM) to store crucial data and run authentication/cryptographic functions for the boot process.
>COMMENTS: 

- [ ] Handle boot failures gracefully to maintain a secure state and prevent unauthorized access.
>COMMENTS: 

- [ ] Verify expected hardware is present at each boot stage and matches configuration parameters.
>COMMENTS: 

- [ ] Always use ROM-based secure boot with a multi-stage bootloader initiated by read-only code.
>COMMENTS: 

#### Encryption requirements
- [ ] Remove weaker algorithm options in encryption protocols to prevent downgrade attacks.
>COMMENTS: 

- [ ] Avoid insecure block modes, padding modes, small block size ciphers, and weak hashing algorithms unless necessary for compatibility.
>COMMENTS: 

- [ ] Ensure cryptographic operations are constant-time to prevent information leaks.
>COMMENTS: 

- [ ] Store encryption keys in secure modules (SAM, TPM, HSM, or trusted key stores).
>COMMENTS: 

- [ ] Avoid using insecure protocols like FTP and Telnet.
>COMMENTS: 

- [ ] Use industry-standard cipher suites, the strongest algorithms, and the latest encryption protocol versions.
>COMMENTS: 

- [ ] Apply encryption appropriate to the data classification.
>COMMENTS: 

- [ ] Ensure cryptographic components can be reconfigured, upgraded, or swapped to protect against breaks.
>COMMENTS: 

#### Secure Operating System requirements
- [ ] Implement an encrypted file system.
>COMMENTS: 

- [ ] Include only necessary OS components to support device functions.
>COMMENTS: 

- [ ] Assign minimum access rights to files and directories.
>COMMENTS: 

- [ ] Securely boot the OS and keep OS components updated to the latest stable versions.
>COMMENTS: 

- [ ] Disable services; restrict write permissions to the root file system.
>COMMENTS: 

#### Securing Software Updates requirements
- [ ] Verify digital signatures and certificates before starting the update process.
>COMMENTS: 

- [ ] Implement a fail-safe mechanism for safe state during update failures.
>COMMENTS: 

- [ ] Identify and manage all sensitive data created and processed by the application.
>COMMENTS: 

- [ ] Encrypt update packages to prevent reverse engineering.
>COMMENTS: 

- [ ] Cryptographically validate the integrity and authenticity of update packages before installation.
>COMMENTS: 

- [ ] Encrypt sensitive information using approved algorithms for confidentiality and integrity.
>COMMENTS: 

- [ ] Automatically determine and install all required dependencies during updates; ensure safe state if dependencies cannot be resolved.
>COMMENTS: 

- [ ] Classify and delete old or out-of-date sensitive personal information automatically or as required.
>COMMENTS: 

- [ ] Implement anti-rollback functions to prevent reverting to vulnerable software versions.
>COMMENTS: 

- [ ] Assess production software images to remove unnecessary debug and symbolic information.
>COMMENTS: 

- [ ] Provide clear language on data collection and use; obtain opt-in consent from users.
>COMMENTS: 

- [ ] Identify the software update mechanism in the Device Security Level Agreement (DSLA).
>COMMENTS: 

- [ ] Audit access to sensitive data without logging the data itself, in compliance with data protection directives.
>COMMENTS: 

- [ ] Overwrite sensitive information in memory when no longer needed to prevent memory dumping attacks.
>COMMENTS: 

- [ ] Protect against TOCTOU attacks by ensuring packages cannot be modified between validation and installation.
>COMMENTS: 

- [ ] Clearly identify update support timespan and frequency in the DSLA.
>COMMENTS: 

#### Logging requirements
- [ ] Set maximum log file size and rotate logs and store in a separate partition from other system files.
>COMMENTS: 

- [ ] Restrict access rights to log files to the minimum necessary.
>COMMENTS: 

- [ ] Ensure logged data complies with data protection regulations.
>COMMENTS: 

- [ ] Implement log levels for standard lightweight logging with options for detailed logging when needed.
>COMMENTS: 

- [ ] Send log data over a secure channel if it contains sensitive information or requires tamper protection.
>COMMENTS: 

- [ ] Run the logging function in a separate operating system process.
>COMMENTS: 

- [ ] Synchronize to an accurate time source for correlating log timestamps.
>COMMENTS: 

- [ ] For limited logging capacity, log start-up/shutdown parameters, login/access attempts, and unexpected events.
>COMMENTS: 

### MALICIOUS CODE
#### Code Integrity Controls Requirements
- [ ] Use code analysis tool that can detect potentially malicious code, unsafe file operations and network connections.
>COMMENTS: 

#### Network Communication Requirements
- [ ] Use a certificate store or pin the endpoint certificate/public key; reject connections with different certificates/keys.
>COMMENTS: 

- [ ] Avoid relying on a single insecure communication channel for critical operations.
>COMMENTS: 

- [ ] Encrypt data on the network using TLS and ensure consistent use of secure channels.
>COMMENTS: 

- [ ] Verify the X.509 certificate of the remote endpoint; accept only certificates signed by a trusted CA.
>COMMENTS: 

- [ ] Depend on up-to-date connectivity and security libraries.
>COMMENTS: 

- [ ] Align TLS settings with current best practices or as close as possible given mobile OS support.
>COMMENTS: 

### MOBILE SECURITY
#### Resiliency against reverse Engineering Requirements
- [ ] Implement device binding using a unique device fingerprint.
>COMMENTS: 

- [ ] Trigger various types of responses, including delayed and stealthy ones.
>COMMENTS: 

- [ ] Apply application-level payload encryption for defense in depth.
>COMMENTS: 

- [ ] Apply obfuscation to programmatic defenses to impede dynamic analysis.
>COMMENTS: 

- [ ] Detect and respond to the app running in an emulator.
>COMMENTS: 

- [ ] Detect and respond to tampering with code and data in memory,  executable files and critical data within the sandbox.
>COMMENTS: 

- [ ] Detect and respond to widely used reverse engineering tools and frameworks.
>COMMENTS: 

- [ ] Detect and respond to the presence of rooted or jailbroken devices.
>COMMENTS: 

- [ ] Prevent debugging and detect/respond to attached debuggers.
>COMMENTS: 

- [ ] Use robust obfuscation schemes for sensitive computations; prefer hardware-based isolation when possible.
>COMMENTS: 

- [ ] Encrypt executable files and libraries, and/or encrypt or pack important code and data segments.
>COMMENTS: 

- [ ] Implement multiple mechanisms in each defense category for increased resiliency.
>COMMENTS: 

#### Platform Requirements
- [ ] Clear WebView's cache, storage, and loaded resources before destruction.
>COMMENTS: 

- [ ] Prevent usage of custom third-party keyboards when entering sensitive data.
>COMMENTS: 

- [ ] Protect sensitive functionality exported through IPC facilities and custom URL schemes.
>COMMENTS: 

- [ ] Disable JavaScript in WebViews unless explicitly required.
>COMMENTS: 

- [ ] Request the minimum set of permissions necessary.
>COMMENTS: 

- [ ] Configure WebViews to allow only necessary protocol handlers, ideally only supporting HTTPS.
>COMMENTS: 

- [ ] Protect against screen overlay attacks (Android only).
>COMMENTS: 

- [ ] Ensure WebView only renders JavaScript within the app package if native methods are exposed.
>COMMENTS: 

### SESSION MANAGEMENT
#### Defenses Against Session Management Exploits
- [ ] Verify the application ensures a valid login session or requires re-authentication or secondary verification before allowing any sensitive transactions or account modifications.
>COMMENTS: 

#### Session Binding Requirements
- [ ] Generate a new session token upon user authentication.
>COMMENTS: 

- [ ] Generate session tokens using approved cryptographic algorithms and have at least 64 bits of entropy.
>COMMENTS: 

- [ ] Store session tokens in the browser using secure methods, such as secured cookies or HTML5 session storage.
>COMMENTS: 

### STORED CRYPTOGRAPHY
#### Algorithms Requirements
- [ ] Ensure cryptographic modules fail securely and handle errors to prevent Padding Oracle attacks.
>COMMENTS: 

- [ ] Authenticate encrypted data using signatures, authenticated cipher modes, or HMAC.
>COMMENTS: 

- [ ] Allow reconfiguration, upgrading, or swapping of cryptographic algorithms, key lengths, and modes to protect against cryptographic breaks.
>COMMENTS: 

- [ ] Avoid using insecure block modes, padding modes, ciphers with small block sizes, and weak hashing algorithms unless required for backward compatibility.
>COMMENTS: 

- [ ] Perform cryptographic operations in constant-time to avoid leaking information.
>COMMENTS: 

- [ ] Use industry-proven or government-approved cryptographic algorithms, modes, and libraries.
>COMMENTS: 

- [ ] Configure encryption initialization vectors, cipher configurations, and block modes securely.
>COMMENTS: 

- [ ] Ensure nonces, initialization vectors, and other single-use numbers are not reused with the same encryption key.
>COMMENTS: 

#### Data Classification Requirements
- [ ] Encrypt regulated financial data at rest (e.g., financial accounts, credit history, tax records, pay history, beneficiaries, de-anonymized market or research records), private data at rest (e.g., personally identifiable information (PII), sensitive personal information, data subject to GDPR) and health data at rest (e.g., medical records, medical device details, de-anonymized research records).
>COMMENTS: 


