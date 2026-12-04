import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Row from "@/components/Row";
import { inr } from "@/lib/format";

export default function BudgetBreakdown({ data, view }) {
  return (
    <Card>
      <CardHeader><CardTitle>Group budget</CardTitle></CardHeader>
      <CardContent className="divide-y">
        <Row l="Your group budget" v={inr(view.budget)} />
        <Row l="Entry fees" v={inr(data.group_entry_cost)} />
        <Row l="Transportation" v={inr(data.selected_transport_group_cost)} />
        <Row l="Total trip cost" v={inr(view.total)} bold />
        <Row l="Remaining budget" v={inr(data.remaining_budget_group)} bold />
      </CardContent>
    </Card>
  );
}
