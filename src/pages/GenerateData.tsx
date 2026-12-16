import { motion } from "framer-motion";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { GeneratorForm } from "@/components/generator/GeneratorForm";

export default function GenerateData() {
  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-display font-bold mb-2">
            Generate Dataset
          </h1>
          <p className="text-muted-foreground">
            Configure and generate privacy-safe synthetic financial data
          </p>
        </motion.div>

        {/* Generator Form */}
        <GeneratorForm />
      </div>
    </DashboardLayout>
  );
}
