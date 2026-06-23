"use client";

import { useTRPC } from "@/trpc/client";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { parseUserAgent } from "@/lib/helpers/format-utils";
import { groupActivityByDate, ActivityItem, ACTIVITY_META } from "@/lib/helpers/profile-utils";
import { cn } from "@/lib/utils";
import { format } from "path";
import { Separator } from "@/components/ui/separator";



export function ActivityTab() {
  const trpc = useTRPC();
  const { data: activity, isLoading } = useQuery(
    trpc.activity.getMyActivity.queryOptions({ limit: 30 })
  );
 
  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full rounded-xl" />
        ))}
      </div>
    );
  }
 
  if (!activity?.length) {
    return (
      <Card>
        <CardContent className="py-16 text-center">
          <p className="text-sm text-muted-foreground">No activity yet</p>
        </CardContent>
      </Card>
    );
  }
 
  const grouped = groupActivityByDate(activity as ActivityItem[]);
 
  return (
    <div className="space-y-6">
      {Object.entries(grouped).map(([date, items]) => (
        <div key={date}>
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest mb-3 px-1">
            {date}
          </p>
          <Card className="overflow-hidden p-0">
            <CardContent className="p-0">
              {items.map((item, i) => {
                const meta = ACTIVITY_META[item.type];
                const Icon = meta.iconName;
                // const Icon = ACTIVITY_ICONS[meta.iconName];
                return (
                  <div key={item.id}>
                    <div className="flex items-center gap-4 px-5 py-3.5">
                      {/* {Icon && <Icon className={cn("w-4 h-4 shrink-0", meta.color)} aria-hidden />} */}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{meta.label}</p>
                        <p className="text-xs text-muted-foreground truncate">
                          {parseUserAgent(item.userAgent)}
                          {item.ipAddress && (
                            <span className="font-mono ml-2">{item.ipAddress}</span>
                          )}
                        </p>
                      </div>
                      <time className="text-xs text-muted-foreground whitespace-nowrap">
                        {/* {format(new Date(item.createdAt), "HH:mm")} */}
                      </time>
                    </div>
                    {i < items.length - 1 && <Separator />}
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>
      ))}
    </div>
  );
}
 