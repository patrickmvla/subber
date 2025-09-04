"use client";

import ReactMarkdown from "react-markdown";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

const markdownContent = `# How Subber Works

A breakdown of the technology and privacy considerations behind the application.

## Privacy First: Your Files Stay on Your Machine

The most important principle behind Subber is **user privacy**. Your video files are **never uploaded** to any server. All processing—including the sensitive hashing operation—occurs **entirely within your web browser**.

This local processing ensures:
- **Complete privacy**: Your media content never leaves your device.
- **High performance**: Only a small piece of data (the hash) is transmitted over the internet, not multi-gigabyte video files.

## The Hashing Algorithm

To identify a movie or episode, [OpenSubtitles.com](https://www.opensubtitles.com) does not rely on file or title names. Instead, it uses a **unique digital fingerprint** known as a **hash**. This hash is generated from specific segments of your video file using the official OpenSubtitles hashing algorithm.

### Hash Calculation Steps

1. **File Size**  
   The total size of the video file in bytes is recorded.

2. **Head**  
   The first **64 kilobytes (65,536 bytes)** of the file are read.

3. **Tail**  
   The last **64 kilobytes (65,536 bytes)** of the file are read.

These three components—file size, head, and tail—are combined and processed using the **MD5 hashing algorithm** to produce a unique identifier.

> 🔐 **Note**: The resulting hash is a short text string that uniquely identifies your video file without exposing any actual content.

This hash is then sent to the OpenSubtitles API to search for matching subtitles.

## Secure API Communication

Subber uses a secure **client-server architecture** to protect your credentials and ensure safe interaction with the OpenSubtitles API.

### Client-Side (Your Browser)
- You select a local folder containing video files.
- Subber scans for supported video formats.
- Hashes are computed **locally** for each file.

### Backend Server
- Receives **only the hash** and your **credentials** (if provided in Settings).
- Acts as a secure intermediary, communicating with the OpenSubtitles API on your behalf.
- Never receives your video files.

> ✅ Your **API key and password** are never exposed in frontend code.  
> 🔁 If no credentials are provided, the app may use server-side keys for limited, anonymous access.

## The Complete Workflow

Subber is designed for simplicity, speed, and security. Here's how it works from start to finish:

1. **Select Folder**  
   Choose a directory on your computer containing video files.

2. **Analyze & Hash**  
   - The app filters files by video extensions (e.g., ).  
   - Each file's hash is calculated **in your browser** using the method described above.

3. **Fetch Subtitles**  
   - Click "Fetch" to send the hashes to our secure backend.  
   - The server queries OpenSubtitles using your credentials (or fallback keys).

4. **View & Download**  
   - Matching subtitles are displayed in the interface.  
   - You can preview results and download subtitle files directly to your device.

---

💡 **Summary**: Subber prioritizes **privacy**, **security**, and **efficiency** by keeping your files local, using standardized hashing, and securely delegating API interactions. You stay in control—always.
`;

const HowItWorksPage = () => {
  return (
    <main className="flex-1 p-4 sm:px-6 md:py-8">
      <Card>
        <CardHeader>
          <CardTitle>How Subber Works</CardTitle>
          <CardDescription>
            A breakdown of the technology and privacy considerations behind the
            application.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="prose prose-slate max-w-none dark:prose-invert">
            <ReactMarkdown>{markdownContent}</ReactMarkdown>
          </div>
        </CardContent>
      </Card>
    </main>
  );
};

export default HowItWorksPage;
