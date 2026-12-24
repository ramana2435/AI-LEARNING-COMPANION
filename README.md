# AI-LEARNING-COMPANION
 An AI-powered Learning Companion that helps students understand complex concepts through intelligent doubt-solving, personalized explanations, and an interactive learning experience.
# 🌳 DOUBTTREE AI – AI-Powered Learning Companion

### Learn Better. Understand Faster. Never Stop Exploring.

## 1. About the Project

DOUBTTREE AI is an AI-powered learning companion designed to help students understand educational content without interrupting their learning process.

While watching an educational video or studying online material, students often come across unfamiliar concepts and questions. Searching for answers separately can interrupt their concentration and consume valuable time.

I developed DOUBTTREE AI to address this problem by providing an interactive AI assistant that helps students ask questions, understand difficult topics, and receive clear explanations in one place.

The main idea behind this project is simple: students should be able to learn at their own pace and get help whenever they need it.

## 2. Problem Statement

Students frequently face difficulties when learning through online educational platforms.

Some common challenges include:

- Understanding complex topics explained in educational videos.
- Finding reliable answers to questions that arise during learning.
- Switching between multiple websites to search for explanations.
- Language barriers when learning technical subjects.
- Difficulty accessing learning resources with limited internet connectivity.

These challenges affect the overall learning experience and make independent learning more difficult.

## 3. Proposed Solution

DOUBTTREE AI provides an AI-powered assistant that allows students to ask questions and receive contextual explanations while learning.

Instead of leaving the educational content to search for answers, students can interact with the learning assistant through a browser extension.

The system uses the Groq API to generate AI-powered responses and provides a simple interface for interacting with the assistant.

## 4. Key Features

### AI-Powered Doubt Solving
Students can ask questions about topics they find difficult and receive understandable explanations.

### Browser Extension Integration
The learning assistant can be accessed through a floating button and sidebar while browsing educational content.

### Multilingual Support
The application is designed to support multiple languages, including:
- English
- Telugu
- Hindi
- Tamil
- Kannada
- Malayalam

### Interactive AI Chat
Students can communicate with the AI assistant through a conversational interface.

### Offline and Low-Bandwidth Support
Browser storage technologies such as IndexedDB and Chrome Storage help retain selected learning data locally and improve accessibility when connectivity is limited.

### Student-Friendly Interface
The interface is designed to be simple and easy to use, allowing students to focus on learning rather than navigating complicated features.

## 5. Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js, Next.js, TypeScript |
| Styling | Tailwind CSS |
| State Management | Zustand |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| AI Integration | Groq API |
| Browser Extension | Chrome Extension APIs |
| Local Storage | IndexedDB, Chrome Storage |

## 6. System Architecture

The application follows a client-server architecture.

**Workflow:**

1. The student opens educational content in the browser.
2. The student accesses the DOUBTTREE AI floating assistant.
3. The sidebar opens and provides an interface to enter questions.
4. The frontend sends the question to the backend.
5. The backend communicates with the Groq API.
6. The AI-generated response is returned to the application.
7. The student receives an explanation through the chat interface.

The backend is responsible for handling requests and coordinating communication with the AI service.

## 7. How the Application Works

**Step 1:** Open the browser and access educational content.

**Step 2:** Click the DOUBTTREE AI floating assistant.

**Step 3:** Enter a question related to the topic being studied.

**Step 4:** The application processes the question through the backend.

**Step 5:** Groq AI generates a response.

**Step 6:** Read the explanation and continue learning.

## 8. Project Structure

The project is organized into separate frontend, backend, and browser extension components to make development and maintenance easier.

```text
DOUBTTREE-AI/
│
├── frontend/
│   ├── src/
│   ├── components/
│   └── pages/
│
├── backend/
│   ├── src/
│   ├── routes/
│   ├── controllers/
│   └── models/
│
├── extension/
│   ├── manifest.json
│   ├── background.js
│   └── content.js
│
├── README.md
└── package.json
```

*Note: This is a representative structure. Update it to match the actual repository folders.*

## 9. Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB
- Groq API key
- Google Chrome browser

### Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd DOUBTTREE-AI
```

### Install Dependencies

Install dependencies separately in the frontend and backend directories according to their package.json files.

```bash
cd frontend
npm install
```

```bash
cd ../backend
npm install
```

### Environment Configuration

Create a `.env` file in the backend directory.

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
GROQ_API_KEY=your_groq_api_key
```

Never upload API keys or other sensitive credentials to GitHub.

### Run the Application

Start the backend and frontend using their respective development scripts.

```bash
npm run dev
```

Refer to each package.json for the exact available scripts.

## 10. Screenshots and Demonstration

The following screenshots demonstrate the application's interface and major workflows.

- Application home page
- Browser extension interface
- AI chat interface
- AI-generated explanations
- Multilingual learning interface

<img width="1907" height="1015" alt="Screenshot 2026-12-24 162655" src="https://github.com/user-attachments/assets/1af4d75a-33be-4930-be9e-bc976699166d" />


## 11. Development and CodeZero Experience

During development, I used CodeZero as an AI-assisted development tool to support repository analysis and understand different parts of the application.

I followed a controlled approach rather than depending entirely on generated code.

Some of the tasks involved:

1. Understanding the existing project structure and identifying the responsibilities of different modules.
2. Reviewing frontend and backend components to understand how data flows through the application.
3. Analyzing API integration and identifying potential error-handling issues.
4. Reviewing application functionality and identifying areas that require improvement.
5. Understanding existing code before making or suggesting modifications.

I also used read-only analysis prompts when I wanted to understand the repository without allowing automatic changes.

This experience helped me understand the importance of reviewing AI-generated suggestions, validating implementation decisions, and maintaining control over the development process.

## 12. Testing and Validation

Testing is important to ensure that the application behaves as expected.

The following areas should be validated:

- Frontend component functionality.
- Backend API request and response handling.
- Groq API integration.
- Database connectivity.
- Input validation and error handling.
- Browser extension functionality.
- Handling of API failures and network interruptions.

Only verified test results should be reported in the final submission.

## 13. Challenges Faced

During development, some of the important challenges included:

- Integrating the browser extension with the web application.
- Establishing communication between frontend and backend services.
- Handling AI API requests and responses.
- Managing application state across different components.
- Providing a consistent user experience.
- Understanding and debugging existing code without affecting working functionality.

Working through these challenges improved my understanding of full-stack development and application integration.

## 14. Future Improvements

There are several possibilities for improving DOUBTTREE AI in the future:

- Personalized learning recommendations.
- Automatic generation of study notes.
- AI-generated quizzes based on learning topics.
- Learning progress tracking.
- Better contextual understanding of educational videos.
- Expanded language support.
- Improved offline learning capabilities.

## 15. Conclusion

DOUBTTREE AI is an attempt to make online learning more interactive and accessible.

Through this project, I explored how artificial intelligence can be integrated into a practical educational application using modern web technologies.

More importantly, the project helped me understand the complete development process, from identifying a real-world problem to designing, implementing, integrating, and testing a software solution.

**The goal is not just to provide answers, but to help students understand what they are learning.**

---

**Project:** DOUBTTREE AI – AI Learning Companion  
**Category:** Artificial Intelligence / EdTech  
**Repository:** YOUR_GITHUB_REPOSITORY_URL  
**Developed by:** Maddili Ramana
<img width="1907" height="1015" alt="Screenshot 2026-12-24 162655" src="https://github.com/user-attachments/assets/4de2223b-831d-454d-8876-3c00c0e4bc70" />
<img width="1600" height="851" alt="image" src="https://github.com/user-attachments/assets/553c28c4-ad2d-4e51-bda6-85802ef97f69" /> 
                                                                                                                                                                                             https://drive.google.com/file/d/1sooFqzyN0-pYvrVySPvlQW8uho2soQfj/view?usp=drivesdk       "OPEN THIS LINK TO VIEW MY PROJECT COMPLETE EXECUTION"
