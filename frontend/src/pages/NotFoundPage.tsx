import { Link } from 'react-router-dom';
import { Compass, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-md py-12">
      <Card className="text-center">
        <CardContent className="p-8 space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#EBF4FF] text-[#0A66C2]">
            <Compass className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#191919]">Page not found</h1>
            <p className="mt-1.5 text-sm text-[#5E5E5E]">
              The page you requested does not exist on LinkSphere.
            </p>
          </div>
          <Button asChild size="pill">
            <Link to="/">
              <Home className="h-4 w-4" />
              Return to Feed
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

