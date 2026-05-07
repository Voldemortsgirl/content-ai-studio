export const QUESTIONNAIRE_PATTERNS = `
# Questionnaire Patterns

## Principle
Never send a default questionnaire unchanged. Build questions around the customer's sector, public positioning, known OVHcloud products, specific workloads, internal notes, and missing proof points.

## Required question areas

### Context and company background
- How should the company be presented in the case study?
- What does the company do, who does it serve, and what markets/geographies matter most?
- What differentiates the company from competitors?
- What key figures can be disclosed: users, customers, countries, transactions, traffic, revenue growth, team size, infrastructure scale?

### Challenge
- What specific business or technical problem triggered the project?
- What was the previous infrastructure/provider/process?
- Why did the situation become urgent?
- What were the constraints: cost, scale, latency, compliance, sovereignty, availability, sustainability, migration effort, team resources?
- What would have happened if the issue had not been solved?

### Evaluation and decision
- Which criteria mattered most when choosing a cloud provider?
- Which alternatives were considered?
- Why did OVHcloud win?
- Which OVHcloud differentiators were decisive: sovereignty, predictable pricing, performance, local region, certifications, support, anti-DDoS, bare metal control, private connectivity, sustainability?
- What concerns did the team have before choosing OVHcloud, and how were they addressed?

### Solution and implementation
- Which OVHcloud products/services are used? Ask for exact names.
- How are the products used in the architecture?
- Which workloads run on OVHcloud?
- What requirements drove the infrastructure choice: IOPS, latency, throughput, CPU/GPU, RAM, storage, network, availability, compliance?
- How long did implementation or migration take?
- What challenges arose during implementation, and how were they resolved?
- What support did OVHcloud provide?
- Can the customer provide or validate an architecture diagram?

### Results
- What measurable outcomes can be disclosed?
- Ask for before/after data: cost, latency, throughput, uptime, deployment time, scalability, regional coverage, team productivity, carbon reporting, customer experience.
- What can the customer do now that was not possible before?
- What has been the business impact?
- Did results meet or exceed expectations?

### Future outlook
- What comes next in the OVHcloud relationship?
- Are there new regions, workloads, products, or services under consideration?
- What advice would the customer give to a peer considering a similar project?

## Quote prompts
Generate quote prompts that are standalone and include OVHcloud or the specific OVHcloud product.

Categories:
- Challenge quote
- Solution experience quote 1
- Solution experience quote 2
- Results quote 1
- Results quote 2

## Metric prompts
Ask for metric validation without inventing final values:
- Can you validate the estimated cost reduction range?
- Can you share before/after latency in milliseconds by region?
- Can you share IOPS, throughput, or indexing performance improvements?
- Can you share uptime/availability targets and actual results?
- Can you share number of regions/datacentres before and after OVHcloud?
- Can you share any carbon calculator outputs or sustainability reporting figures?
`
