"use client";
import BackToTop from "@/app/v1/_components/backtoTop";
import Header from "@/app/v1/_components/header";
import { Wrapper } from "@/components/Layout";
import SpinnerCenterScreen from "@/app/v1/_components/loader/SpinnerCenterScreen";
import { FadeIn } from "@/app/v1/_components/motionAnimation/FadeIn";
import useScrollToHash from "@/app/v1/_hooks/useScrollToHash";
import { useState } from "react";
import Carousel from "./_page_component/home/Carousel";
import { CustomerEngagement } from "./_page_component/home/CustomerEngagement";
import { CustomerRetained } from "./_page_component/home/CustomerRetained";
import { EvolveRetention } from "./_page_component/home/EvolveRetention";
import { FeatureShowcase } from "./_page_component/home/feature_showcase";
import LifeCycleManagement from "./_page_component/home/LifeCycleManagement";
import OnePlatform from "./_page_component/home/OnePlatform";
import Partnered from "./_page_component/home/Partnered";
import { ScrollVideos } from "./_page_component/home/ScrollVideos";
import ScrollWrapper from "./_page_component/home/ScrollWrapper";
import { TrainingEcosystem } from "./_page_component/home/TrainingEcosystem";

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
    },
  },
};
const sectionVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      delay: 0.2,
    },
  },
};
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const Page = () => {
  const [loading, setLoading] = useState(true);

  setTimeout(() => {
    setLoading(false);
  }, 3000);
  useScrollToHash(-80);
  return (
    <>
      <ScrollWrapper loading={loading}>
        <BackToTop />

        {/* <ScrollBottomIndicator /> */}
        <div className=" bg-[#f5f5f5] transition-colors ">
          <SpinnerCenterScreen loading={loading} />
          <div className=" flex flex-col lg:gap-y-16 gap-y-12">
            <Wrapper>
              <section
                id="first-screen"
                className="scroll-snap-section lg:min-h-screen w-full flex flex-col lg:gap-y-16  lg:pt-8 pt-4"
              >
                <Header />
                <div className="mt-5 lg:mt-0">
                  <FeatureShowcase containerVariants={containerVariants} />
                </div>
                <CustomerRetained />
              </section>
            </Wrapper>
            {!loading && (
              <div className="flex flex-col lg:gap-y-16 gap-y-12">
                <Wrapper>
                  <section
                    id="training-ecosystem"
                    className="scroll-snap-section w-full lg:pt-6 "
                  >
                    <FadeIn>
                      <TrainingEcosystem />
                    </FadeIn>
                  </section>
                </Wrapper>
                <section className="lg:pt-20 z-20 ">
                  <Partnered containerVariants={containerVariants} />
                </section>
                <Wrapper className="hidden lg:block ">
                  <section
                    id="lifecycle-management"
                    className="scroll-snap-section lg:mt-16 w-full hidden lg:block"
                  >
                    <LifeCycleManagement />
                  </section>
                </Wrapper>
                <div className="hidden lg:block mb-16" id="customer-engagement">
                  <ScrollVideos />
                  {/* <ScrollImageSequence
                    totalFrames={93}
                    getFrameUrl={(i) => `/frames/${i}.jpg`}
                    scrollLength={600}
                  />
                  <ScrollVideo
                    src="/video/customer-engagements.webm"
                    className="flex-1"
                  /> */}
                </div>
                <Wrapper className="lg:hidden">
                  <section
                    id="customer-engagement"
                    className="scroll-snap-section w-full lg:pt-16"
                  >
                    <FadeIn from="right">
                      <CustomerEngagement />
                    </FadeIn>
                  </section>
                </Wrapper>

                <section
                  id="one-platform"
                  className="scroll-snap-section  w-full lg:pt-16 lg:mb-[200px] max-w-[1900px] mx-auto lg:px-10 2xl:px-[120px] "
                >
                  <OnePlatform />
                </section>

                <Wrapper>
                  <section
                    id="carousel-section"
                    className="scroll-snap-section w-full lg:pt-16"
                  >
                    <Carousel
                      itemVariants={itemVariants}
                      sectionVariants={sectionVariants}
                    />
                  </section>
                </Wrapper>
              </div>
            )}
          </div>

          {!loading && (
            <div className=" flex flex-col lg:gap-y-16 gap-y-8  mt-4 lg:mt-16">
              <section
                id="evolve-retention"
                className="scroll-snap-section w-full  "
              >
                <EvolveRetention />
              </section>

              {/* Copyright - Centered */}

              <div className="flex-1 text-center pb-4 ">
                <p className="text-[#012733] lg:text-[#294559] lg:text-sm text-xs">
                  © {new Date().getFullYear()} PROCARMA. All rights reserved.
                </p>
              </div>
            </div>
          )}
        </div>
      </ScrollWrapper>
    </>
  );
};

export default Page;
