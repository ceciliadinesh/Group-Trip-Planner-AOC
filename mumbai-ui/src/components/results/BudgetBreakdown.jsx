import { Wallet, Ticket, Bus, Calculator, PiggyBank } from "lucide-react";
import Row from "@/components/Row";
import { inr } from "@/lib/format";

export default function BudgetBreakdown({ data, view }) {
  return (
    <section className="glass rounded-2xl p-4">
      <h3 className="mb-2 flex items-center gap-2.5 font-serif text-lg font-bold text-gray-900">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#f97316]/10 text-[#f97316]">
          <Wallet className="h-4 w-4" />
        </span>
        Group budget
      </h3>

      <Row icon={Wallet} l="Your group budget" v={inr(view.budget)} />
      <Row icon={Ticket} l="Entry fees" v={inr(data.group_entry_cost)} />
      <Row icon={Bus} l="Transportation" v={inr(data.selected_transport_group_cost)} />

      <div className="mt-2 rounded-xl bg-[#0097b2]/10 px-3">
        <Row icon={Calculator} l="Total trip cost" v={inr(view.total)} bold />
        <Row icon={PiggyBank} l="Remaining budget" v={inr(data.remaining_budget_group)} bold />
      </div>
    </section>
  );
}