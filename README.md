# ֎ SubChat: A Full-Stack AI Chatbot

A real-time, AI-powered chatbot application featuring secure authentication, a live chat interface, and a robust backend workflow. This project was developed for the Subspace Internship Assessment.

**[▶️ View the Live Application](https://subaichatt.netlify.app/)**

---

## Core FeatureS:

-   **Secure User Authentication:** Full sign-up/sign-in flow with mandatory email verification, powered by Nhost Auth.
-   **Real-Time Chat Interface:** A live, responsive chat UI where user and bot messages appear instantly without page reloads, built with **GraphQL Subscriptions**.
-   **Seamless Conversation Flow:** Users can start a new conversation by simply sending a message. The chat title is automatically generated from the first few words of the query.
-   **AI-Powered Responses:** The chatbot is powered by a free model from OpenRouter, connected via a secure n8n workflow that handles all external API calls.
-   **Robust Role-Based Security:** The database is protected with Hasura's Row-Level Security, ensuring complete data isolation between users.

---

## Technology Stack

| Category             | Technology                               |
| -------------------- | ---------------------------------------- |
| **Frontend**         | React (Vite), Apollo Client              |
| **Backend (BaaS)**   | Nhost (Postgres, Hasura GraphQL, Auth)   |
| **Workflow Automation**| n8n.io                                   |
| **AI Service**       | OpenRouter (Mistral 7B Instruct)         |
| **Hosting**          | Netlify                                  |

---

## System Architecture: The Data Flow of a Single Message

The application follows a strict, secure, and event-driven data flow. The frontend is completely decoupled from the backend logic.

1.  **React Frontend:** A user sends a message. The app calls two GraphQL mutations:
    *   `insert_messages_one` to immediately save the user's message to the database.
    *   The `sendMessage` **Hasura Action**.

2.  **Hasura Action:** This action acts as a secure bridge. It receives the request and triggers a webhook to the **n8n workflow**, forwarding the user's message and session variables (`x-hasura-user-id`).

3.  **n8n Workflow:** This is the application's brain.
    *   It first performs a **security check** by querying Hasura to ensure the user owns the chat.
    *   If authorized, it calls the **OpenRouter API** with the user's message.
    *   It receives the AI's response and saves it back to the database using another Hasura mutation.

4.  **GraphQL Subscription:** The React frontend has an open, real-time subscription to the `messages` table. The moment n8n saves the bot's reply, Hasura pushes this new data to the frontend, and the UI updates instantly.

---

## Backend Implementation Highlights

### 1. Hasura: The Secure Data Hub

#### **Row-Level Security (RLS)**
All data access is restricted to the `user` role. The permissions rules ensure that users can only read and write chat and message data associated with their own `user_id`.


#### **Hasura Actions**
The `sendMessage` action is the *only* way the frontend can trigger the chatbot logic, providing a secure and controlled gateway to the n8n workflow.


### 2. n8n: The Logic Engine

The n8n workflow orchestrates the entire chatbot response process, from security validation to the final database write. This keeps our frontend clean and our API keys secure.


---

## Frontend Implementation Highlights

### **Real-Time with GraphQL Subscriptions**

The core of the real-time experience is powered by the `useSubscription` hook from Apollo Client. This opens a persistent WebSocket connection to Hasura, which pushes new messages to the UI the moment they are inserted into the database, whether they are from the user or the bot.

```jsx
// src/components/MessageView.jsx

const GET_MESSAGES = gql`
  subscription GetMessages($chatId: uuid!) { ... }
`;

const { data, loading, error } = useSubscription(GET_MESSAGES, { variables: { chatId } });
```

This event-driven approach is highly efficient and scalable, providing a truly modern chat experience.

---

## How to Run Locally

1.  **Clone the repository:**
    ```sh
    git clone https://github.com/your-username/your-repo-name.git
    cd your-repo-name
    ```

2.  **Install dependencies:**
    ```sh
    npm install
    ```



3.  **Run the development server:**
    ```sh
    npm run dev
    ```

---

## Assignment Submission

-   **Name:** `Ashmita Sen Roy`
-   **Deployed:** `https://subaichatt.netlify.app/`
