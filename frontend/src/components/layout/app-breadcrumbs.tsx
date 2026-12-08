import { Fragment } from "react"
import { Link, useMatches } from "react-router"
import { Slash } from "lucide-react"
import { z } from "zod"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"

const crumbHandleSchema = z.object({ crumb: z.string() })

export function AppBreadcrumbs() {
  const matches = useMatches()

  const crumbs = matches.flatMap((match) => {
    const result = crumbHandleSchema.safeParse(match.handle)
    if (!result.success) return []
    return [{ label: result.data.crumb, pathname: match.pathname }]
  })

  if (crumbs.length === 0) return null

  return (
    <Breadcrumb>
      <BreadcrumbList>
        {crumbs.map((crumb, index) => {
          const isLast = index === crumbs.length - 1

          return (
            <Fragment key={crumb.pathname}>
              <BreadcrumbItem>
                {isLast ? (
                  <BreadcrumbPage>{crumb.label}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink render={<Link to={crumb.pathname} />}>
                    {crumb.label}
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
              {!isLast && (
                <BreadcrumbSeparator className="text-muted-foreground/60">
                  <Slash />
                </BreadcrumbSeparator>
              )}
            </Fragment>
          )
        })}
      </BreadcrumbList>
    </Breadcrumb>
  )
}
