import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Stylo Admin",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#faf7f2] text-[#26150c]">{children}</div>
  );
}
