import { LottieWeb } from "@/app/v1/_components/Animation/lottie-web";
import { Title } from "@/app/v1/_components/typography/Typography";
import { Suspense } from "react";
const LifeCycleManagement = () => {
  return (
    <section className="w-full">
      <div className="text-center z-10 relative  mb-32">
        <Title>LIFE CYCLE MANAGEMENT</Title>
      </div>
      <div className="  ">
        <Suspense fallback={<div>Loading animation...</div>}>
          <LottieWeb src={"/json/lifecycle.json"} />
        </Suspense>
      </div>
    </section>
  );
};

export default LifeCycleManagement;
