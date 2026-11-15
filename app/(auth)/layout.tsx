export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <main className="flex flex-1 items-center justify-center bg-secondary px-4 py-10">
      {children}
    </main>
  );
}
