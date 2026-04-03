import "./globals.css";
import {ChatProvider} from "@/context/ChatContext";
export const metadata = {
  title: "PlutoAI — Chat",
  description: "ChatGPT Clone powered by OpenAI GPT-4.1 nano",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <ChatProvider>{children}</ChatProvider>
        </body>
    </html>
  );
}
