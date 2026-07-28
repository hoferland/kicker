import { MatchForm } from '@/components/MatchForm'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export function NewMatchPage() {
  return (
    <div className="max-w-xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>New Match</CardTitle>
        </CardHeader>
        <CardContent>
          <MatchForm />
        </CardContent>
      </Card>
    </div>
  )
}
