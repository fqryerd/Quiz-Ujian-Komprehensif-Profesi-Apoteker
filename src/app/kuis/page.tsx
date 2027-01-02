import { QuizRunner } from "@/components/QuizRunner";
import { MODULES, QUESTIONS } from "@/lib/sample-data";

export default function KuisPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Simulasi Kuis Ala Moodle</h1>
        <p className="mt-1 text-sm text-slate-600">
          Dilengkapi timer, panel navigasi nomor soal, penanda ragu-ragu, serta pembahasan setelah selesai.
        </p>
      </div>
      <QuizRunner modules={MODULES} questions={QUESTIONS} />
    </div>
  );
}
