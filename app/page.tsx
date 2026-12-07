import { Suspense } from "react";
import { NiyamSetuApp } from "@/components/NiyamSetuApp";

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-sm text-slate-500">
          Loading NiyamSetu AI...
        </div>
      }
    >
      <NiyamSetuApp />
    </Suspense>
  );
}
