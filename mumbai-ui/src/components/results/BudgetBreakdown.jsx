import { Wallet, Ticket, Bus, Calculator, PiggyBank } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Row from "@/components/Row";
import { inr } from "@/lib/format";

export default function BudgetBreakdown({ data, view }) {
  return (
    <Card className="rounded-2xl border-gray-200 bg-white shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2.5 font-serif text-lg text-gray-900">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 text-orange-600">
            <Wallet className="h-4 w-4" />
          </span>
          Group budget
        </CardTitle>
      </CardHeader>

      <CardContent className="pt-0">
        <Row icon={Wallet} l="Your group budget" v={inr(view.budget)} />
        <Row icon={Ticket} l="Entry fees" v={inr(data.group_entry_cost)} />
        <Row icon={Bus} l="Transportation" v={inr(data.selected_transport_group_cost)} />

        <div className="mt-2 rounded-xl bg-orange-50/60 px-4">
          <Row icon={Calculator} l="Total trip cost" v={inr(view.total)} bold />
          <Row icon={PiggyBank} l="Remaining budget" v={inr(data.remaining_budget_group)} bold />
        </div>
      </CardContent>
    </Card>
  );
}