# Office Management App - Frontend

This is the frontend application for the Office Management App, built with React, Vite, and Tailwind CSS. It provides a comprehensive dashboard and management interface for organizations, HR, and employees.

## 🚀 Features

*   **Role-Based Access Control**: Different dashboards and views for Super Admins, Org Admins, HR Managers, Department Admins, and Employees.
*   **Real-time Notifications**: Instant updates using Socket.io for requests and system alerts.
*   **Employee & Department Management**: Comprehensive tools to manage organizational structures.
*   **Analytics & Reporting**: Interactive charts and data visualization using Recharts.
*   **Modern UI/UX**: Built with Shadcn UI, Radix UI, and Tailwind CSS for a responsive, accessible, and premium design.
*   **Robust State Management**: Utilizes Redux Toolkit for global state and React Query for server state and caching.
*   **Form Validation**: Secure and user-friendly forms powered by React Hook Form and Zod.

## 🛠️ Technologies Used

*   **Core**: React 19, Vite
*   **Styling**: Tailwind CSS 4, Shadcn UI, Radix UI
*   **State Management**: Redux Toolkit, React-Redux, @tanstack/react-query
*   **Routing**: React Router DOM
*   **Real-time**: Socket.io-client
*   **Forms & Validation**: React Hook Form, Zod
*   **Charts**: Recharts
*   **HTTP Client**: Axios

## 📁 Project Structure

*   `src/`: Contains all React components, pages, layouts, state management, and utility functions.
*   `public/`: Static assets.
*   `dist/`: The production build output.

## ⚙️ Setup Instructions

1.  **Clone the repository and navigate to the frontend directory:**
    ```bash
    cd frontend
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Configure Environment Variables:**
    Create a `.env` file in the root directory:
    ```env
    VITE_API_URL=http://localhost:5000/api
    ```

4.  **Run the application (Development):**
    ```bash
    npm run dev
    ```
    This will start the Vite development server and open the application in your default browser.

5.  **Build for Production:**
    ```bash
    npm run build
    ```

## 📜 Available Scripts

*   `npm run dev`: Starts the Vite development server.
*   `npm run build`: Builds the application for production.
*   `npm run lint`: Runs ESLint to check for code quality issues.
*   `npm run preview`: Previews the production build locally.
