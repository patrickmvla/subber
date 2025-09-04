"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { toast } from "sonner";
import { useEffect } from "react";

const formSchema = z.object({
  apiKey: z.string().min(1, { message: "API Key is required." }),
  username: z.string().min(1, { message: "Username is required." }),
  password: z.string().min(1, { message: "Password is required." }),
});

const SettingsPage = () => {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      apiKey: "",
      username: "",
      password: "",
    },
  });

  useEffect(() => {
    // Load saved settings from localStorage when the component mounts
    const savedApiKey = localStorage.getItem("OPENSUBTITLES_API_KEY") || "";
    const savedUsername = localStorage.getItem("OPENSUBTITLES_USERNAME") || "";
    const savedPassword = localStorage.getItem("OPENSUBTITLES_PASSWORD") || "";
    form.reset({
      apiKey: savedApiKey,
      username: savedUsername,
      password: savedPassword,
    });
  }, [form]);


  const onSubmit = (values: z.infer<typeof formSchema>) => {
    localStorage.setItem("OPENSUBTITLES_API_KEY", values.apiKey);
    localStorage.setItem("OPENSUBTITLES_USERNAME", values.username);
    localStorage.setItem("OPENSUBTITLES_PASSWORD", values.password);
    toast.success("Settings saved successfully!");
  };

  return (
    <main className="flex-1 p-4 sm:px-6 md:py-8">
       <Card>
        <CardHeader>
          <CardTitle>API Settings</CardTitle>
          <CardDescription>
            Manage your OpenSubtitles.com API credentials here. These are saved
            securely in your browser.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <FormField
                control={form.control}
                name="apiKey"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>API Key</FormLabel>
                    <FormControl>
                      <Input placeholder="Your OpenSubtitles API Key" {...field} />
                    </FormControl>
                    <FormDescription>
                      You can generate this from your opensubtitles.com profile.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Username</FormLabel>
                    <FormControl>
                      <Input placeholder="Your OpenSubtitles Username" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="Your OpenSubtitles Password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit">Save Settings</Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </main>
  );
};

export default SettingsPage;