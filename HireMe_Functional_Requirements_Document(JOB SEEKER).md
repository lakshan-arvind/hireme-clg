HIREME

FUNCTIONAL REQUIREMENTS DOCUMENT

Skill-Based Recruitment Platform Connecting Job Seekers and Employers

Project ID: SEC25CSSO226 Department of Computer Science and Engineering
Sri Sairam Engineering College

Prepared from the supplied HireMe PDL and Cycle 1 -- Problem
Identification and Validation documents Document Version: 1.0 \| Date:
31 October 2026

Proposed Technology Stack Next.js + TypeScript \| Python + FastAPI \|
Supabase (PostgreSQL, Auth and Storage)

## Document Control

  -----------------------------------------------------------------------
  Item                                Details
  ----------------------------------- -----------------------------------
  Document title                      HireMe -- Functional Requirements
                                      Document

  Version                             1.0

  Project ID                          SEC25CSSO226

  Project guide                       Dr. K. Latha

  Department / Institution            Computer Science and Engineering,
                                      Sri Sairam Engineering College

  Project team                        Lakshan Arvind S (Team Lead);
                                      Jeevan Kumar M; Mithun B

  Source documents                    HIREME PDL (Student and Job
                                      Seeker); Cycle 1 -- Problem
                                      Identification and Validation

  Target architecture                 Next.js frontend, FastAPI backend,
                                      Supabase platform
  -----------------------------------------------------------------------

### Revision History

  -----------------------------------------------------------------------
  Version                 Date                    Description
  ----------------------- ----------------------- -----------------------
  1.0                     31 October 2026         Initial FRD prepared
                                                  from the supplied
                                                  project documents and
                                                  the selected technology
                                                  stack.

  -----------------------------------------------------------------------

## 1. Introduction

### 1.1 Purpose

This Functional Requirements Document (FRD) defines the intended
functionality, user roles, workflows, data requirements, interfaces,
security expectations, and acceptance criteria for HireMe. It is
intended to guide implementation, testing, and review of the actual web
application.

### 1.2 Product Scope

HireMe is an intelligent recruitment platform intended to bridge job
seekers and employers through skill-based candidate-job matching. It
emphasizes skills, competencies, certifications, and assessment
performance rather than relying only on resumes, academic
qualifications, or keyword filtering. The platform brings job discovery,
skill verification, candidate matching, assessments, interview support,
and recruitment management into one system.

### 1.3 Problem Statement

Traditional recruitment systems commonly depend on resumes, academic
qualifications, keyword-based filtering, and subjective recruiter
decisions. These approaches may fail to represent candidates' actual
capabilities, contribute to hiring bias, prolong recruitment cycles, and
produce inefficient candidate-job matching. Fresh graduates, people with
limited work experience, women, and candidates from underrepresented
backgrounds may face additional barriers. Startups and SMEs also need
efficient ways to identify qualified candidates while controlling
recruitment time and operational costs.

### 1.4 Objectives

-   Enable job seekers to create profiles and showcase skills,
    competencies, and certifications.

-   Allow employers to define job requirements and discover candidates
    whose skills align with those requirements.

-   Support structured skill-based assessments and provide assessment
    results.

-   Provide AI-assisted interview analysis and candidate feedback.

-   Recommend relevant job opportunities based on candidate skills and
    interests.

-   Help employers shortlist suitable candidates more efficiently.

-   Promote transparent, inclusive recruitment and reduce
    over-dependence on conventional resume screening.

### 1.5 Intended Audience

The document is intended for the project team, project guide,
developers, testers, UI/UX designers, and stakeholders evaluating the
HireMe system.

## 2. Product Overview

### 2.1 Product Perspective

HireMe will be delivered as a web application. The Next.js frontend will
provide role-based user interfaces. The FastAPI backend will expose REST
APIs and own the platform's business logic, validation, matching
workflows, assessment orchestration, and AI integrations. Supabase will
provide PostgreSQL database services, authentication support, and file
storage.

### 2.2 User Classes and Roles

  -----------------------------------------------------------------------
  Role                    Description             Main capabilities
  ----------------------- ----------------------- -----------------------
  Job Seeker / Candidate  Student, fresher, or    Register/login, manage
                          other person seeking    profile, upload resume,
                          employment.             maintain skills and
                                                  certifications,
                                                  discover jobs, apply,
                                                  take assessments,
                                                  practice interviews,
                                                  view results and
                                                  recommendations.

  Employer / Recruiter    Company or recruiter    Register/login, manage
                          seeking candidates.     company profile, post
                                                  jobs, specify required
                                                  skills, review matched
                                                  candidates, view
                                                  permitted candidate
                                                  information, manage
                                                  applications, and
                                                  record hiring
                                                  decisions.

  Administrator           Authorized platform     Manage users and
                          operator.               platform records,
                                                  review reports,
                                                  moderate inappropriate
                                                  content, and oversee
                                                  platform operations.
                                                  Detailed admin
                                                  workflows are an
                                                  implementation
                                                  extension because the
                                                  source PDFs do not
                                                  specify them.
  -----------------------------------------------------------------------

### 2.3 Operating Environment

-   Web browsers on desktop, tablet, and mobile devices.

-   Frontend: Next.js App Router with TypeScript and responsive styling.

-   Backend: Python with FastAPI, exposing documented REST endpoints.

-   Data platform: Supabase PostgreSQL, Supabase Auth, and Supabase
    Storage.

-   AI/NLP capabilities: external LLM services and/or Python NLP
    components selected during implementation. The specific model
    provider is not fixed by the source documents.

### 2.4 Assumptions and Dependencies

-   Users have internet access and a supported modern browser.

-   AI features depend on the availability, latency, usage limits, and
    cost of the selected model/API provider.

-   Resume parsing quality depends on document format, readability, and
    extraction service performance.

-   Employers are responsible for entering accurate job descriptions and
    skill requirements.

-   The platform provides decision support; final recruitment decisions
    remain with employers and should include human review.

-   Supabase project configuration, database policies, storage buckets,
    and environment secrets must be maintained securely.

## 3. Functional Requirements

### 3.1 Account Registration, Login and Role Management

  -----------------------------------------------------------------------
  ID                      Requirement             Priority
  ----------------------- ----------------------- -----------------------
  FR-AUTH-01              The system shall allow  Must
                          a new user to register  
                          with the required       
                          account details.        

  FR-AUTH-02              The system shall allow  Must
                          registered users to log 
                          in and log out          
                          securely.               

  FR-AUTH-03              The system shall        Must
                          support the Job Seeker  
                          and Employer roles.     

  FR-AUTH-04              The system shall        Must
                          display                 
                          role-appropriate pages  
                          and restrict            
                          role-specific actions.  

  FR-AUTH-05              The backend shall       Must
                          verify the user's       
                          authentication token    
                          and authorization       
                          before protected        
                          operations.             

  FR-AUTH-06              The system should       Should
                          provide account         
                          recovery/password reset 
                          using the configured    
                          authentication service. 

  FR-AUTH-07              The system should       Should
                          support an              
                          administrator role for  
                          platform oversight.     
  -----------------------------------------------------------------------

### 3.2 Job Seeker Profile and Resume Management

  -----------------------------------------------------------------------
  ID                      Requirement             Priority
  ----------------------- ----------------------- -----------------------
  FR-CAN-01               The system shall allow  Must
                          job seekers to create   
                          and update a personal   
                          profile.                

  FR-CAN-02               The profile shall       Must
                          support skills,         
                          competencies,           
                          education, experience,  
                          and certifications      
                          where provided.         

  FR-CAN-03               The system shall allow  Must
                          a job seeker to upload  
                          a resume in supported   
                          file formats.           

  FR-CAN-04               The system shall store  Must
                          uploaded resumes in     
                          private file storage    
                          and associate each file 
                          with its owner.         

  FR-CAN-05               The system should allow Should
                          users to review and     
                          correct extracted       
                          profile/skill           
                          information before      
                          using it for matching.  

  FR-CAN-06               The system shall allow  Should
                          a job seeker to view    
                          profile completeness    
                          and missing             
                          information.            
  -----------------------------------------------------------------------

### 3.3 Resume Analysis and Skill Extraction

  -----------------------------------------------------------------------
  ID                      Requirement             Priority
  ----------------------- ----------------------- -----------------------
  FR-RES-01               The system shall submit Must
                          an uploaded resume for  
                          text extraction and     
                          skill identification.   

  FR-RES-02               The system shall        Must
                          identify relevant       
                          skills from resume      
                          content using AI/NLP    
                          processing.             

  FR-RES-03               The system shall        Must
                          associate extracted     
                          skills with the job     
                          seeker's profile after  
                          review or confirmation. 

  FR-RES-04               The system should       Should
                          identify potential      
                          skill gaps by comparing 
                          a candidate's skills    
                          with selected job       
                          requirements.           

  FR-RES-05               The system shall        Should
                          communicate processing  
                          failures and allow the  
                          user to retry an        
                          unsuccessful upload or  
                          analysis.               
  -----------------------------------------------------------------------

### 3.4 Employer and Company Profile

  -----------------------------------------------------------------------
  ID                      Requirement             Priority
  ----------------------- ----------------------- -----------------------
  FR-EMP-01               The system shall allow  Must
                          an employer to create   
                          and update a            
                          company/recruiter       
                          profile.                

  FR-EMP-02               The system shall        Must
                          associate job postings  
                          and recruitment         
                          activity with the       
                          employer account.       

  FR-EMP-03               The system should allow Should
                          employers to maintain   
                          company information     
                          relevant to job         
                          seekers.                
  -----------------------------------------------------------------------

### 3.5 Job Posting and Management

  -----------------------------------------------------------------------
  ID                      Requirement             Priority
  ----------------------- ----------------------- -----------------------
  FR-JOB-01               The system shall allow  Must
                          authorized employers to 
                          create job postings.    

  FR-JOB-02               A job posting shall     Must
                          include a title,        
                          description, role       
                          information, and        
                          required skills.        

  FR-JOB-03               The system shall allow  Must
                          employers to edit,      
                          close, or update their  
                          own job postings.       

  FR-JOB-04               The system shall        Must
                          display active job      
                          postings to job         
                          seekers.                

  FR-JOB-05               The system should       Should
                          support job search and  
                          filtering by relevant   
                          job attributes and      
                          skills.                 
  -----------------------------------------------------------------------

### 3.6 Skill-Based Candidate--Job Matching

  -----------------------------------------------------------------------
  ID                      Requirement             Priority
  ----------------------- ----------------------- -----------------------
  FR-MATCH-01             The system shall        Must
                          compare candidate       
                          skills with the         
                          required skills defined 
                          in job postings.        

  FR-MATCH-02             The system shall        Must
                          generate relevant job   
                          matches for job         
                          seekers.                

  FR-MATCH-03             The system shall        Must
                          generate a list of      
                          potentially suitable    
                          candidates for          
                          employers.              

  FR-MATCH-04             The system should       Should
                          display matching        
                          reasons, such as        
                          matched skills and      
                          identified gaps.        

  FR-MATCH-05             The system should allow Could
                          users to refine         
                          recommendations using   
                          available filters.      

  FR-MATCH-06             Matching results shall  Must
                          be treated as           
                          recommendations and     
                          shall not automatically 
                          make final hiring       
                          decisions.              
  -----------------------------------------------------------------------

### 3.7 Job Discovery and Applications

  -----------------------------------------------------------------------
  ID                      Requirement             Priority
  ----------------------- ----------------------- -----------------------
  FR-APP-01               The system shall allow  Must
                          job seekers to browse   
                          and view job details.   

  FR-APP-02               The system shall allow  Must
                          job seekers to submit   
                          an application to an    
                          active job.             

  FR-APP-03               The system shall        Should
                          prevent duplicate       
                          active applications to  
                          the same job by the     
                          same candidate, unless  
                          the business rules      
                          permit otherwise.       

  FR-APP-04               The system shall allow  Must
                          job seekers to view     
                          their application       
                          status.                 

  FR-APP-05               The system shall allow  Must
                          employers to view       
                          applications received   
                          for their own jobs.     

  FR-APP-06               The system should allow Should
                          employers to update     
                          application             
                          stages/statuses.        
  -----------------------------------------------------------------------

### 3.8 Skill-Based Assessments

  -----------------------------------------------------------------------
  ID                      Requirement             Priority
  ----------------------- ----------------------- -----------------------
  FR-ASMT-01              The system shall        Must
                          provide structured      
                          assessments to evaluate 
                          skills relevant to a    
                          job or skill area.      

  FR-ASMT-02              The system shall        Must
                          present assessment      
                          questions and collect   
                          candidate responses.    

  FR-ASMT-03              The system shall        Must
                          evaluate responses      
                          according to the        
                          assessment's configured 
                          evaluation rules.       

  FR-ASMT-04              The system shall store  Must
                          assessment attempts,    
                          scores, and associated  
                          candidate/job           
                          references.             

  FR-ASMT-05              The system shall        Must
                          display assessment      
                          results to the          
                          candidate.              

  FR-ASMT-06              The system should       Should
                          provide feedback about  
                          strengths and areas     
                          requiring improvement.  
  -----------------------------------------------------------------------

### 3.9 AI-Assisted Interview Practice and Analysis

  -----------------------------------------------------------------------
  ID                      Requirement             Priority
  ----------------------- ----------------------- -----------------------
  FR-INT-01               The system shall        Must
                          provide an AI-assisted  
                          interview practice      
                          experience.             

  FR-INT-02               The system should       Should
                          generate or select      
                          interview questions     
                          relevant to the chosen  
                          job role or skill area. 

  FR-INT-03               The system shall        Must
                          capture candidate       
                          responses through the   
                          supported interview     
                          interface.              

  FR-INT-04               The system shall        Must
                          analyze available       
                          interview response data 
                          and produce performance 
                          insights.               

  FR-INT-05               The system shall        Must
                          provide feedback        
                          intended to help        
                          candidates identify     
                          strengths and           
                          improvement areas.      

  FR-INT-06               The system shall make   Must
                          clear that AI interview 
                          feedback is assistive   
                          and may be imperfect.   

  FR-INT-07               Any audio, video,       Must
                          transcription, or       
                          facial-expression       
                          analysis beyond text    
                          response analysis shall 
                          require explicit        
                          design, consent,        
                          privacy controls, and   
                          validation before       
                          release.                
  -----------------------------------------------------------------------

### 3.10 Personalized Job Recommendations

  -----------------------------------------------------------------------
  ID                      Requirement             Priority
  ----------------------- ----------------------- -----------------------
  FR-REC-01               The system shall        Must
                          recommend jobs based on 
                          the candidate's         
                          recorded skills and     
                          interests.              

  FR-REC-02               The system should use   Should
                          assessment outcomes and 
                          skill-gap information   
                          to refine               
                          recommendations when    
                          available.              

  FR-REC-03               The system should       Should
                          explain the main        
                          factors contributing to 
                          a recommendation.       
  -----------------------------------------------------------------------

### 3.11 Recruitment Management for Employers

  -----------------------------------------------------------------------
  ID                      Requirement             Priority
  ----------------------- ----------------------- -----------------------
  FR-HIRE-01              The system shall allow  Must
                          employers to review     
                          candidates matched to   
                          their job requirements. 

  FR-HIRE-02              The system shall allow  Must
                          employers to review     
                          permitted candidate     
                          profile and assessment  
                          information.            

  FR-HIRE-03              The system shall        Should
                          support employers in    
                          recording shortlist and 
                          hiring-stage decisions. 

  FR-HIRE-04              The system shall        Must
                          maintain access         
                          restrictions so         
                          employers can only      
                          access recruitment      
                          records associated with 
                          their                   
                          organization/jobs.      
  -----------------------------------------------------------------------

### 3.12 Notifications and Status Updates

  -----------------------------------------------------------------------
  ID                      Requirement             Priority
  ----------------------- ----------------------- -----------------------
  FR-NOT-01               The system should       Should
                          notify candidates when  
                          application statuses    
                          change.                 

  FR-NOT-02               The system should       Should
                          notify employers when   
                          new applications are    
                          received.               

  FR-NOT-03               The system may provide  Could
                          in-app notifications    
                          for assessment and      
                          interview events.       
  -----------------------------------------------------------------------

## 4. External Interface Requirements

### 4.1 User Interface

-   The interface shall be responsive and usable on desktop, tablet, and
    mobile screen sizes.

-   The application shall provide distinct navigation and dashboards for
    job seekers and employers.

-   Forms shall provide clear labels, validation messages, and
    actionable error states.

-   Job cards, candidate lists, assessment screens, and interview
    feedback shall present information in a readable and consistent
    format.

-   The application should provide loading, empty, success, and failure
    states for asynchronous operations.

### 4.2 Software Interfaces

  -----------------------------------------------------------------------
  Interface                           Purpose / responsibility
  ----------------------------------- -----------------------------------
  Next.js frontend ↔ FastAPI          HTTPS REST API calls for profiles,
                                      jobs, applications, assessments,
                                      matching, and interview workflows.
                                      JSON request/response payloads.

  FastAPI ↔ Supabase PostgreSQL       Persist and retrieve application
                                      data using a controlled server-side
                                      database access approach.

  Next.js / FastAPI ↔ Supabase Auth   User sign-in and token-based
                                      authentication; FastAPI verifies
                                      tokens for protected operations.

  FastAPI ↔ Supabase Storage          Upload, retrieve, and manage
                                      resumes and other permitted files
                                      using private buckets and
                                      controlled access.

  FastAPI ↔ AI/LLM/NLP provider       Resume parsing, skill extraction,
                                      question support, interview
                                      feedback, and related AI-assisted
                                      features. Provider selection is
                                      TBD.
  -----------------------------------------------------------------------

### 4.3 API Design Expectations

-   FastAPI shall expose versioned REST endpoints (for example,
    /api/v1).

-   Request and response schemas shall be validated using Pydantic.

-   Protected endpoints shall require valid authentication and
    authorization.

-   API errors shall use consistent HTTP status codes and structured
    error responses.

-   Interactive API documentation shall be available through FastAPI's
    OpenAPI/Swagger support in development and controlled environments.

## 5. Data Requirements

### 5.1 Proposed Logical Data Entities

  -----------------------------------------------------------------------
  Entity / table          Key data (illustrative) Relationships
  ----------------------- ----------------------- -----------------------
  profiles                user_id, role,          Linked to Supabase Auth
                          display_name, contact   user.
                          fields, created_at      

  student_profiles        user_id, education,     One-to-one with
                          experience, interests,  profile.
                          profile_summary         

  employer_profiles       user_id, company_name,  One-to-one with
                          description, website,   profile; owns jobs.
                          organization details    

  skills                  id, name, category      Referenced by
                                                  user_skills and
                                                  job_skills.

  user_skills             user_id, skill_id,      Many-to-many
                          proficiency/source      profile-skill mapping.

  certifications          id, user_id, title,     Belongs to candidate.
                          issuer, issue_date,     
                          file_path               

  resumes                 id, user_id,            Belongs to candidate.
                          storage_path,           
                          file_name, parse_status 

  jobs                    id, employer_id, title, Owned by employer.
                          description, status,    
                          location/type fields    

  job_skills              job_id, skill_id,       Many-to-many job-skill
                          importance              mapping.

  applications            id, job_id,             Connects candidate and
                          candidate_id, status,   job.
                          applied_at              

  assessments             id, title, skill/job    Can be assigned to
                          reference,              candidate/job.
                          configuration           

  assessment_attempts     id, assessment_id,      Belongs to assessment
                          candidate_id, score,    and candidate.
                          status, submitted_at    

  interviews              id, candidate_id,       Interview session
                          job_id, session_status, reference.
                          consent_status          

  interview_reports       id, interview_id,       Belongs to interview.
                          summary, strengths,     
                          improvement_areas       

  recommendations         id, candidate_id,       Connects candidate to
                          job_id, match_score,    recommended job.
                          explanation, created_at 
  -----------------------------------------------------------------------

The table names and fields above are a proposed logical starting point
for implementation, not a schema explicitly defined in the supplied
PDFs. Final column types, constraints, indexes, retention policies, and
migration scripts must be designed during database implementation.

### 5.2 Data Handling Rules

-   Use UUID identifiers for primary entities and enforce foreign-key
    relationships.

-   Store resume files in Supabase Storage; store file metadata and
    storage paths in PostgreSQL.

-   Do not store secret keys or privileged credentials in
    browser-accessible code.

-   Apply row-level access policies and backend authorization to protect
    candidate and employer records.

-   Collect only information required for recruitment and platform
    functionality.

-   Define retention and deletion rules for resumes, assessment
    attempts, interview recordings, and generated reports before
    production launch.

## 6. Non-Functional Requirements

  -----------------------------------------------------------------------
  ID                      Category                Requirement
  ----------------------- ----------------------- -----------------------
  NFR-01                  Performance             Common user actions
                                                  such as opening
                                                  dashboards, viewing
                                                  jobs, and loading
                                                  profiles should respond
                                                  promptly under the
                                                  expected initial user
                                                  load. Numeric targets
                                                  must be established
                                                  through performance
                                                  testing.

  NFR-02                  Scalability             The system architecture
                                                  should allow frontend,
                                                  backend, database, and
                                                  AI workloads to scale
                                                  independently where
                                                  hosting supports it.

  NFR-03                  Availability            Production deployment
                                                  should use reliable
                                                  managed hosting and
                                                  monitoring. An explicit
                                                  uptime target is to be
                                                  agreed.

  NFR-04                  Security                All production
                                                  communication shall use
                                                  HTTPS. Secrets shall be
                                                  stored in server-side
                                                  environment
                                                  configuration.

  NFR-05                  Authorization           Role-based
                                                  authorization and
                                                  database row-level
                                                  policies shall prevent
                                                  unauthorized access to
                                                  user and recruitment
                                                  data.

  NFR-06                  Privacy                 Personal information,
                                                  resumes, and interview
                                                  data shall be handled
                                                  with appropriate
                                                  consent, access
                                                  controls, and retention
                                                  rules.

  NFR-07                  Usability               The application shall
                                                  provide a consistent,
                                                  accessible, responsive
                                                  interface with
                                                  understandable
                                                  validation and error
                                                  messages.

  NFR-08                  Maintainability         The codebase shall use
                                                  modular frontend
                                                  components, modular
                                                  FastAPI
                                                  routers/services,
                                                  documented APIs, and
                                                  database migrations.

  NFR-09                  Reliability             The system shall handle
                                                  failed AI/API calls,
                                                  file upload failures,
                                                  and database errors
                                                  gracefully without
                                                  reporting false
                                                  success.

  NFR-10                  Fairness                AI-generated matches
                                                  and assessments shall
                                                  be monitored for
                                                  accuracy and potential
                                                  bias; human review
                                                  shall remain part of
                                                  hiring decisions.

  NFR-11                  Compatibility           The web application
                                                  shall support current
                                                  major desktop and
                                                  mobile browsers.

  NFR-12                  Observability           Backend errors and
                                                  important system events
                                                  should be logged
                                                  without unnecessarily
                                                  exposing passwords,
                                                  tokens, resume
                                                  contents, or other
                                                  sensitive data.
  -----------------------------------------------------------------------

## 7. Security and Privacy Requirements

-   Supabase Auth shall manage user identity and issue authentication
    tokens; FastAPI shall verify tokens before processing protected
    requests.

-   The application shall enforce role and ownership checks on every
    sensitive operation, not merely hide frontend controls.

-   Supabase Row Level Security (RLS) shall be enabled and tested for
    tables exposed through Supabase client access.

-   Supabase service-role credentials shall only be used in trusted
    server environments and shall never be shipped to the browser.

-   Resume storage shall use private buckets. Access should be mediated
    through authorization checks and short-lived signed URLs where
    appropriate.

-   File uploads shall be checked for allowed extensions, MIME types,
    size limits, and safe processing.

-   Interview recording or camera/microphone access shall be opt-in with
    clear disclosure of purpose, data use, retention, and deletion.

-   AI output shall be treated as advisory. The platform shall not
    present inferred personality, emotion, or facial-expression scores
    as objective measures of candidate suitability.

-   Administrative actions and sensitive recruitment status changes
    should be auditable.

## 8. Main User Workflows

### 8.1 Job Seeker Workflow

1.  The job seeker registers or logs in and selects/uses the Job Seeker
    role.

2.  The user completes a profile and adds skills, education, experience,
    and certifications.

3.  The user uploads a resume; the system stores it and initiates resume
    analysis.

4.  The user reviews extracted skills and updates the profile where
    needed.

5.  The system compares the profile with available job requirements and
    displays relevant matches.

6.  The user views job details and submits an application.

7.  The user completes any assessment or AI-assisted interview practice
    made available.

8.  The user reviews assessment results, interview feedback, skill gaps,
    recommendations, and application status.

### 8.2 Employer Workflow

1.  The employer registers or logs in and completes a company/recruiter
    profile.

2.  The employer creates a job posting and specifies the required skills
    and job details.

3.  The system makes the job visible to eligible job seekers and
    evaluates candidate-job relevance.

4.  The employer reviews matched candidates and received applications.

5.  The employer reviews permitted profile and assessment information.

6.  The employer updates candidate/application stages and records
    recruitment decisions.

### 8.3 System-Level Workflow

1.  Next.js collects user input and calls the relevant FastAPI endpoint.

2.  FastAPI validates the request, verifies identity/permissions, and
    executes business logic.

3.  FastAPI reads/writes structured records in Supabase PostgreSQL and
    files in Supabase Storage.

4.  When required, FastAPI invokes the configured AI/NLP service and
    validates its response.

5.  FastAPI persists results and returns a structured response to
    Next.js.

6.  Next.js displays the result, status, or error to the user.

## 9. Acceptance Criteria

  -----------------------------------------------------------------------
  Area                                Acceptance criteria
  ----------------------------------- -----------------------------------
  Authentication                      A user can register, log in, log
                                      out, and access only pages/actions
                                      permitted for their role.

  Profile                             A job seeker can create and update
                                      profile details and maintain
                                      skills/certifications.

  Resume                              A supported resume can be uploaded,
                                      stored privately, and associated
                                      with the correct user.

  Skill extraction                    The system returns extracted skill
                                      data for a valid resume and handles
                                      unsupported/corrupt files with a
                                      clear error.

  Employer jobs                       An employer can create, edit,
                                      close, and view their own job
                                      postings.

  Matching                            A candidate receives job
                                      recommendations based on profile
                                      skills and job requirements; an
                                      employer can view suitable
                                      candidates.

  Applications                        A candidate can apply to a job and
                                      view status; the owning employer
                                      can view and update the
                                      application.

  Assessments                         A candidate can complete an
                                      assessment and view the stored
                                      result.

  Interview support                   A candidate can complete an
                                      available AI-assisted practice
                                      session and receive feedback, with
                                      required consent controls for any
                                      media capture.

  Security                            Tests confirm users cannot access
                                      other users' private resumes,
                                      profiles, or employer-only
                                      recruitment records.
  -----------------------------------------------------------------------

## 10. Proposed Technical Architecture

  -----------------------------------------------------------------------
  Layer                   Technology              Responsibilities
  ----------------------- ----------------------- -----------------------
  Frontend                Next.js App Router +    Responsive web UI,
                          TypeScript              role-based dashboards,
                                                  forms, job discovery,
                                                  application views,
                                                  assessment and
                                                  interview interfaces.

  UI styling              Tailwind CSS; optional  Consistent responsive
                          shadcn/ui               styling and reusable
                                                  components.

  Backend API             Python + FastAPI        REST endpoints,
                                                  validation,
                                                  authorization, business
                                                  logic, matching
                                                  orchestration,
                                                  assessment logic, AI
                                                  integration.

  Data access             SQLAlchemy              Database access
                          (recommended) + Alembic patterns and schema
                          (recommended)           migrations. These are
                                                  implementation
                                                  recommendations, not
                                                  stated in the source
                                                  PDFs.

  Database                Supabase PostgreSQL     Structured relational
                                                  data and transactional
                                                  records.

  Identity                Supabase Auth           Registration, login,
                                                  token issuance, and
                                                  account management.

  File storage            Supabase Storage        Resume and permitted
                                                  user document storage.

  AI/NLP                  Python NLP libraries    Resume skill
                          and selected LLM API    extraction, interview
                                                  support, feedback, and
                                                  matching assistance.
                                                  Exact provider/model
                                                  remains TBD.

  Deployment              Vercel for Next.js;     Hosting and operational
                          suitable Python hosting delivery. Final
                          for FastAPI; Supabase   provider and plan
                          managed services        selection remain
                                                  deployment decisions.
  -----------------------------------------------------------------------

### 10.1 Architectural Principles

-   FastAPI shall remain the central business-logic layer; frontend
    components should not independently implement recruitment rules.

-   The frontend shall communicate with the backend through documented
    HTTPS APIs.

-   Supabase credentials with elevated privileges shall remain
    server-side.

-   AI operations that may take significant time should be designed for
    asynchronous execution as usage grows.

-   The architecture should be modular so matching, assessments, and
    interview analysis can be improved independently.

## 11. Out of Scope and Items Requiring Confirmation

The supplied PDFs establish the core HireMe concept but do not define
every operational detail. The following items require product decisions
before or during implementation:

-   Exact registration fields, verification requirements, and account
    approval rules.

-   Whether employers require company verification before publishing
    jobs.

-   Supported resume file formats, maximum upload size, and parsing
    language coverage.

-   Matching formula, weighting of skills/certifications/assessments,
    score display, and minimum eligibility thresholds.

-   Assessment question formats, question bank ownership, timing,
    scoring, retake policy, and anti-cheating controls.

-   Interview mode (text, audio, video), recording policy, consent,
    transcription provider, and retention period.

-   Whether employers can see full assessment/interview reports or only
    candidate-approved summaries.

-   Notification channels (in-app, email, SMS) and delivery provider.

-   Admin moderation, dispute handling, reporting, and audit dashboard
    details.

-   Production performance targets, uptime objective, backup schedule,
    data retention, and applicable legal/privacy compliance
    requirements.

-   Whether institution/academician portals or company learning-program
    features are included in the first release. They are not part of the
    core scope established by the two supplied PDFs.

## 12. Risks and Mitigation

  -----------------------------------------------------------------------
  Risk                    Potential impact        Mitigation
  ----------------------- ----------------------- -----------------------
  Data privacy exposure   Unauthorized access to  Supabase RLS, private
                          resumes and personal    storage, token
                          information.            verification, least
                                                  privilege, secure
                                                  secrets, and security
                                                  testing.

  AI accuracy limitations Incorrect skill         Allow user correction,
                          extraction, feedback,   validate outputs, test
                          or matching.            representative cases,
                                                  monitor quality, and
                                                  retain human review.

  Recruitment bias        Unfair or inaccurate    Audit matching
                          recommendations.        outcomes, avoid
                                                  protected-attribute
                                                  proxies where feasible,
                                                  explain
                                                  recommendations, and do
                                                  not automate final
                                                  hiring decisions.

  Integration complexity  Failures between        Define API contracts,
                          frontend, API,          use modular services,
                          database, and AI        automated tests,
                          provider.               structured logs, and
                                                  staged integration.

  AI service limits/cost  Slow responses, quota   Use timeouts, retries
                          errors, or increased    with limits, usage
                          operating cost.         monitoring, caching
                                                  where appropriate, and
                                                  graceful fallback
                                                  states.

  Large file /            Slow user experience    Validate file size,
  long-running tasks      during resume or        process long-running
                          interview processing.   work asynchronously as
                                                  needed, and expose
                                                  processing status.
  -----------------------------------------------------------------------

## 13. SDG Alignment and Expected Impact

The project documents identify the following Sustainable Development
Goals:

  -----------------------------------------------------------------------
  SDG                                 Alignment with HireMe
  ----------------------------------- -----------------------------------
  SDG 10 -- Reduced Inequalities      Promotes skill-focused evaluation
                                      and aims to reduce barriers created
                                      by conventional resume-based
                                      screening.

  SDG 8 -- Decent Work and Economic   Supports access to employment
  Growth                              opportunities and helps employers
                                      identify suitable talent more
                                      efficiently.

  SDG 5 -- Gender Equality            Aims to support fairer and more
                                      inclusive recruitment
                                      opportunities.
  -----------------------------------------------------------------------

Expected impacts described in the PDL document include making interview
preparation more accessible, reducing interview fear, building
confidence, helping students become industry-ready, bridging academic
and industry expectations, and promoting equal opportunities. Expected
benefits include AI-powered mock interviews, role-specific questions,
instant feedback, identification of strengths and skill gaps, reduced
preparation time/cost, and practice flexibility.

## 14. Glossary

  -----------------------------------------------------------------------
  Term                                Meaning
  ----------------------------------- -----------------------------------
  AI                                  Artificial Intelligence.

  API                                 Application Programming Interface.

  FastAPI                             Python framework used to implement
                                      backend APIs.

  FRD                                 Functional Requirements Document.

  LLM                                 Large Language Model.

  NLP                                 Natural Language Processing.

  RBAC                                Role-Based Access Control.

  RLS                                 Row Level Security.

  SDG                                 Sustainable Development Goal.

  SME                                 Small and Medium-Sized Enterprise.

  Supabase                            Backend platform providing
                                      PostgreSQL database and related
                                      services.
  -----------------------------------------------------------------------

## 15. Source Basis

This FRD is based primarily on the two user-provided documents: (1)
HIREME PDL (Student and Job Seeker), which describes the HireMe
abstract, existing-system gap, proposed solution, key features,
workflow, technical modules, feasibility, impact, benefits, and
literature survey; and (2) Cycle 1 -- Problem Identification and
Validation, which describes the recruitment problem, target context,
proposed skill-based solution, and SDG alignment.

The selected implementation stack (Next.js, FastAPI, and Supabase)
follows the user's explicit direction. Detailed requirements for
authentication integration, database entities, API conventions, security
controls, deployment, and acceptance criteria are structured
implementation recommendations added to make the source concept
actionable. Items not established by the source documents are identified
as assumptions, recommendations, or decisions requiring confirmation.
