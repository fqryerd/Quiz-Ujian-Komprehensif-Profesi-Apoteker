import { QuizRunner } from "@/components/QuizRunner";
import { MODULES, QUESTIONS } from "@/lib/sample-data";

export default function KuisPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Ujian CBT</h1>
        <p className="mt-1 text-sm text-slate-600">
          Login dengan akunmu, pilih paket 200 soal, dan masukkan token akses untuk mulai mengerjakan. Maksimal 1 percobaan per akun untuk setiap paket.
        </p>
      </div>
      <QuizRunner modules={MODULES} questions={QUESTIONS} />
    </div>
  );
}
