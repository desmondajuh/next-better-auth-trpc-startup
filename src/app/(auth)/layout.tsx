import { Card, CardContent } from "@/components/ui/card";
import Image from "next/image";
import Link from "next/link";

interface LayoutProps {
  children: React.ReactNode;
}

const layout = ({ children }: LayoutProps) => {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-muted p-2 md:p-10">
      <div className="w-full max-w-sm md:max-w-4xl">
        <div className="flex flex-col gap-6">
          {/* <Logo /> */}
          <Card className="overflow-hidden py-0">
            <CardContent className="grid p-0 md:grid-cols-2">
              <div className="flex items-center justify-center p-3 md:p-8">
                {/* Auth content */}
                {children}
              </div>
              <div className="relative hidden bg-muted md:block">
                <Image
                  src="/assets/auth-bg.jpg"
                  alt="Image"
                  fill
                  // objectFit="cover"
                  sizes="auto"
                  priority
                  className="absolute inset-0 h-full w-full object-cover xdark:brightness-[0.2] xdark:grayscale"
                />
              </div>
            </CardContent>
          </Card>
          <div className="text-balance text-center text-xs text-muted-foreground [&_a]:underline [&_a]:underline-offset-4 hover:[&_a]:text-primary">
            By clicking continue, you agree to our{" "}
            <Link href="/terms">Terms of Service</Link> and{" "}
            <Link href="/privacy">Privacy Policy</Link>.
          </div>
        </div>
      </div>
    </div>
  );
};

export default layout;
