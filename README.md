# LABDSOF

# Diabetes Literacy Assistant  

## Introduction  
The **Diabetes Literacy Assistant** is a citizen-focused web tool designed to support people living with **diabetes type 1 or type 2**, as well as their families and caregivers.  
The goal is to help individuals with **low health literacy** understand diabetes-related terminology, procedures, and self-care routines.  

A **generative AI-powered chatbot** provides simplified, accessible answers to questions about diabetes (nutrition, medication, tests, complications).  
The app also encourages **self-care and routine building** through gamification: users log their **daily blood sugar levels**, and earn badges for consistency (1 week, 2 weeks, 1 month, etc.).  

---

## 1. Market Research & Competitor Analysis  

### Competing Apps  
- **mySugr** – Focused on blood sugar logging and reports.  
- **Glucose Buddy** – Tracks glucose, insulin, and meals.  
- **One Drop** – Provides logging, insights, and coaching.  

### Strengths and Weaknesses  
- *Strengths*: Strong data logging features, integration with medical devices.  
- *Weaknesses*: Complex explanations, not adapted for low literacy, less focus on educational clarity.  

### Unique Value Proposition  
The **Diabetes Literacy Assistant** stands out by combining:  
- **Simplified, plain-language explanations** about diabetes.  
- **AI-powered chatbot** for personalized, easy-to-understand education.  
- **Gamified blood sugar logging** that encourages consistent self-monitoring.  
- **Clear progress visualization** to build motivation and healthy routines.  

---

## 2. Proposed Feature Set  

### Core Features  
- **AI-Powered Chatbot**: Explains diabetes-related terms, tests, and care procedures in simple language.  
- **Diabetes Glossary**: Includes terms like “hypoglycemia,” “HbA1c,” “insulin resistance,” explained with real-life examples.  
- **Daily Logging System**: Users record their blood sugar values every day.  
- **Gamification System**: Badges are unlocked for consistent daily logging (7 days, 14 days, 30 days).  
- **User Profile & Tracking**: Stores history, points, streaks, and earned badges.  

### Innovative Features  
- **Generative AI Education**: Explanations tailored to user’s level of expertise.  
- **Gamified Health Routine**: Focuses on **behavioral consistency** rather than quizzes.  

---

## 3. Personas and Product Vision  

### Personas  
1. **John – Worker with Type 2 Diabetes (45)**  
   - **Challenges**: Forgets to check blood sugar, struggles with medical terms.  
   - **Needs**: Simple explanations, reminders, and motivation.  
   - **Value**: Learns in plain language and stays consistent with monitoring.  

2. **Carla – Mother and Caregiver (32)**  
   - **Challenges**: Needs to monitor her child’s type 1 diabetes and explain terms.  
   - **Needs**: Easy-to-understand guidance and engaging tools for her child.  
   - **Value**: Uses badges and streaks to keep her child motivated.  

3. **Peter – Elderly Patient with Complications (65)**  
   - **Challenges**: Frequently forgets measurements, overwhelmed by medical jargon.  
   - **Needs**: Visual progress tracking, clear explanations.  
   - **Value**: Gains autonomy and confidence in self-care.  

### Product Vision  
The **Diabetes Literacy Assistant** aims to become the go-to tool for accessible diabetes education and routine management.  
It will:  
- **Empower citizens** with clear, personalized explanations.  
- **Promote consistency** through gamified blood sugar logging.  
- **Support healthcare systems** by surfacing insights into literacy gaps.  
- **Foster inclusivity** by simplifying complex diabetes-related information.  

**Vision Statement:**  
> By providing **simple, gamified, and AI-powered explanations** about diabetes, every person can take charge of their condition, improve their daily routines, and reduce the knowledge gap between citizens and healthcare providers.  

---

## 4. Research on the Project Domain  

### Diabetes Literacy  
- **Definition**: The ability to find, understand, and use diabetes-related information to make informed health decisions.  
- **Consequences of Low Literacy**:  
  - Misunderstanding blood sugar targets, prescriptions, or instructions.  
  - Poorer disease management, leading to complications.  
  - Increased reliance on emergency services.  

### AI in Health Education  
- **Generative AI** can simplify medical explanations and personalize responses.  
- **Challenges**:  
  - Ensuring safety and accuracy.  
  - Avoiding diagnosis — focus is on **education, not treatment**.  
  - Building trust with validated sources (WHO, ADA, NIH).  

### Gamification in Health  
- **Evidence**: Improves engagement and adherence in chronic condition management.  
- **Effective Mechanics**:  
  - Streak tracking (daily blood sugar logs).  
  - Progress badges for consistency.  
  - Visual dashboards for motivation.  

### Market Opportunity  
- **Gap**: Existing apps focus on logging but not on **educational clarity for low-literacy users**.  
- **Trend**: Digital health literacy initiatives are growing worldwide.  
- **Opportunity**: Position the assistant as a **citizen-focused educational tool** that supports healthcare professionals.  

---

## 5. Elaborate Questions to Customers  

### General Citizens with Diabetes  
- How often do you measure your blood sugar?  
- Do you usually understand what the values mean?  
- Would reminders and streak rewards motivate you to measure daily?  
- Do you prefer explanations in text, audio, or visuals?  

### Parents & Caregivers  
- Do you struggle to explain diabetes terms to children or elderly relatives?  
- Would gamified streaks help encourage family members to measure regularly?  

### Elderly Citizens  
- Do you sometimes forget to check your blood sugar?  
- Would you like a system that tracks your consistency and shows progress visually?  

### Healthcare Professionals (Secondary Stakeholders)  
- Do patients often misunderstand instructions about blood sugar monitoring?  
- Would a simplified educational tool improve consultations?  
- Would it be useful to see which terms patients struggle with most?  

---

## 6. Definition of Ready (DoR)  

A backlog item is ready when:  
- Written as a **user story** (As a `<persona>`, I want `<action>`, so that `<benefit>`).  
- At least 3–5 **acceptance criteria** defined.  
- Contribution to the **product vision** is clear.  
- Small enough for one sprint.  
- UI/UX mockups attached if needed.  
- Dependencies identified.  
- Content validated for clarity and accuracy.  
- Effort estimated and team aligned.  

---

## 7. Definition of Done (DoD)  

A backlog item is done when:  
- **Code implemented** and follows coding standards.  
- **Peer reviewed** and approved.  
- **Tests created and passed** (unit, integration).  
- **Acceptance criteria met**.  
- No critical technical debt introduced.  
- Successfully integrated into **CI/CD pipeline**.  
- **Deployed to staging environment**.  
- Documentation updated.  
- **WCAG 2.2 AA accessibility compliance** verified.  
- Educational clarity validated for low-literacy audiences.  
- Disclaimer included (*educational purposes only*).  
- Accepted by Product Owner.  

---

## 8. Initial Functional Requirements and NFRs  

### Functional Requirements (Epics)  

#### Epic 1: User Interaction & Chatbot  
- **FR1.1**: Provide AI-powered chatbot for diabetes questions.  
- **FR1.2**: Explanations adapted for low literacy.  

#### Epic 2: Diabetes Glossary  
- **FR2.1**: Glossary of diabetes-related terms in plain language.  
- **FR2.2**: Searchable and browsable entries.  

#### Epic 3: Logging & Gamification  
- **FR3.1**: Users log daily blood sugar values.  
- **FR3.2**: Badges awarded for consistency (7, 14, 30 days).  
- **FR3.3**: Dashboard shows streaks and trends.  

#### Epic 4: User Profile & Tracking  
- **FR4.1**: Users create/manage profiles.  
- **FR4.2**: Profiles store history, streaks, and earned badges.  

#### Epic 5: Analytics & Insights (Future Extension)  
- **FR5.1**: Collect anonymized data on most misunderstood terms.  

---

### Non-Functional Requirements (NFRs)  

- **NFR1**: Chatbot responses within 3 seconds.  
- **NFR2**: Support 1,000 concurrent users.  
- **NFR3**: Explanations written at 6th–8th grade reading level.  
- **NFR4**: WCAG 2.2 AA compliance.  
- **NFR5**: 99.5% uptime.  
- **NFR6**: Daily automated backups.  
- **NFR7**: GDPR-compliant, minimal personal data storage.  
- **NFR8**: Encrypted communication.  
- **NFR9**: Modular design for easy feature expansion.  
- **NFR10**: Disclaimer in all chatbot answers (*educational only*).  
- **NFR11**: Medical content validated against trusted sources (WHO, ADA, NIH).  


## 9.Technologies & Tools

The development of the **Health Literacy Assistant** will be carried out using:
 - **Backend**: implemented in Python, ensuring robustness and flexibility for the chatbot logic, APIs, and database integration.
 - **Frontend**: built with React, providing a accessible and intuitive web interface for users.
 - **Issue Tracking System**: GitHub will be used to manage tasks, track issues.

###

## 10. Continuous Integration/Continuous Deployment (CI/CD) 

The system must have a Continuous Integration/Continuous Deployment (CI/CD) pipeline to ensure high quality development and rapid delivery. This practice must automates the processes of testing, building, and deploying the application, reducing manual errors and increasing efficiency. By enabling faster feedback loops and more frequent iterations, CI/CD supports smoother product evolution, improves reliability, and allows the team to deliver value to users continuously.

- **CI1**: A Continuous Integration/Continuous Deployment pipeline to automate code testing, building, and deployment should be implemented.
- **CI2**: Every code commit shall trigger automated builds and a full suite of tests (unit, integration).
- **CI3**: The pipeline shall support automated deployments to staging and production environments.
- **CI4**: Rollback mechanisms shall be available to restore a stable version in case of deployment failure.
- **CI5**: The CI/CD pipeline shall provide feedback to developers within 10 minutes of a code commit.

## Containerization & Orchestration
The application should be packaged and deployed using Docker containers, ensuring consistency across environments. Deployment in a Kubernetes environment is encouraged to guarantee scalability, flexibility, and easier resource management.

- **CD1**: The system must be containerized using Docker to ensure consistent deployment across different environments.
- **CD2**: The system should support deployment in a Kubernetes environment to enable scalability, flexibility, and efficient resource management.

#  Product Backlog 
---

## Epic 1 – User Onboarding & Profile

### User Registration & Login
- **User Story:** As a user, I want to create an account (or log in with Google/Apple), so that I can personalize my experience.  
- **Acceptance Criteria:** Can sign up with email/password or external login, store name, age, type of diabetes, and medication.

### Profile Setup
- **User Story:** As a user, I want to add my diabetes type, insulin routine, and goals, so that the app can give me tailored advice.  
-  **Acceptance Criteria:** Profile must store insulin type, dosage schedule, and target blood sugar range.

---

## Epic 2 – Learning Library

### Browse Educational Content
- **User Story:** As a user, I want to read articles/videos about diabetes management, so I can learn more about my condition.  
-  **Acceptance Criteria:** Categories: Nutrition, Exercise, Insulin, Lifestyle.

### Save Favorites
- **User Story:** As a user, I want to bookmark articles, so I can come back later.

### Progress Tracking
- **User Story:** As a user, I want to see how many articles I’ve completed, so I feel motivated.

---

## Epic 3 – Chatbot 

### Ask Health Questions
- **User Story:** As a user, I want to ask the chatbot about diabetes (e.g., diet tips, insulin usage), so I get quick answers.  
-  **Acceptance Criteria:** AI chatbot responds with evidence-based info.

### Reminders via Chatbot
- **User Story:** As a user, I want the bot to remind me when it’s time to take insulin, so I don’t forget.

### Symptom Guidance
- **User Story:** As a user, I want to report symptoms (e.g., fatigue, low sugar) to the bot, so it suggests next steps.

---

## Epic 4 – Insulin & Glucose Tracking

### Log Blood Sugar Levels
- **User Story:** As a user, I want to log my blood sugar before/after meals, so I can track patterns.  
-  **Acceptance Criteria:** App should allow manual input and generate charts.

### Log Insulin Intake
- **User Story:** As a user, I want to record when and how much insulin I injected, so I can monitor my routine.

### Analytics & Reports
- **User Story:** As a user, I want weekly/monthly reports, so I can share with my doctor.

---

## Epic 5 – Gamification & Rewards

### Achievements & Trophies
- **User Story:** As a user, I want to earn trophies when I log sugar consistently, complete learning modules, or follow reminders, so I feel rewarded.

### Daily/Weekly Challenges
- **User Story:** As a user, I want small challenges (e.g., “Log sugar for 5 days in a row”), so I stay engaged.

### Leaderboard 
- **User Story:** As a user, I want to compare progress with friends, so I feel part of a community.

---

## Epic 6 – Notifications & Reminders

### Medication Reminders
- **User Story:** As a user, I want push notifications to remind me about insulin doses.

### Learning Reminders
- **User Story:** As a user, I want nudges to read at least one article per week.

### Custom Reminders
- **User Story:** As a user, I want to set personal reminders (e.g., drink water, check glucose).

---

## Epic 7 – Safety & Data

### Emergency Alerts
- **User Story:** As a user, I want to flag critical sugar levels (too high/too low), so I know when to seek help.

### Data Privacy & Export
- **User Story:** As a user, I want my data to be secure and exportable, so I can share with doctors.

## Prioritization :

**MVP**: Onboarding, insulin & sugar logging, chatbot Q&A, learning library basics, trophies.

**Next**: Reports, challenges, reminders, symptom tracking.

**Future**: Leaderboards, community features, AI-driven insights.
