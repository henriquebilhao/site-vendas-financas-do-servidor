import React from 'react';
import { MotionConfig } from 'motion/react';
import { Hero, Nav, StickyCta, TopBar, TrustMarquee } from './landing/HeroAntigo';
import { ForWho, ShiftTimeline } from './landing/Sections';
import { DashboardFeatures } from './landing/Dashboard';
import { Authority, ForWhom, VideoSection } from './landing/Story';
import { Depoimentos } from './landing/Depoimentos';
import { AnnualBenefits, AnnualExclusives, Pricing } from './landing/Pricing';
import { Faq, Footer } from './landing/Closing';

export default function App() {
  return (
    // reducedMotion="user": respeita quem desativou animações no sistema
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen overflow-x-clip bg-navy-900 font-sans text-slate-100 antialiased selection:bg-amber-400 selection:text-slate-950">
        {/* só a faixa com a contagem regressiva fica fixa no topo */}
        <TopBar />
        <Nav />
        <main>
          {/* 1. Promessa principal */}
          <Hero />
          <TrustMarquee />

          {/* 2. Prova social */}
          <Depoimentos />

          {/* 3. Dores do público */}
          <ForWho />

          {/* 4. Resolução: funcionalidades */}
          <VideoSection />
          <ShiftTimeline />

          {/* 5. O painel do app, só com descrições */}
          <DashboardFeatures />

          {/* 6. Ferramentas e entregáveis */}
          <AnnualExclusives />

          {/* 7. Para quem ainda está decidindo */}
          <ForWhom />

          {/* 8. Planos */}
          <Pricing />
          <AnnualBenefits />

          {/* 9. Dúvidas */}
          <Faq />

          {/* 10. Quem criou */}
          <Authority />
        </main>
        <Footer />
        <StickyCta />
      </div>
    </MotionConfig>
  );
}
