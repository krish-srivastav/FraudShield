
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Activity,
  Fingerprint,
  ShieldCheck,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'

import AnimatedBackground from '../components/AnimatedBackground'
import '../styles/landing.css'
import { BrandHierarchy } from '../components/BrandLogo'

const features = [
  {
    number: '01',
    icon: Activity,
    title: 'Transaction intelligence',
    description:
      'Evaluate transaction signals and identify patterns that deserve attention.',
  },
  {
    number: '02',
    icon: Fingerprint,
    title: 'Risk investigation',
    description:
      'Understand why a transaction receives its risk classification.',
  },
  {
    number: '03',
    icon: ShieldCheck,
    title: 'Auditable decisions',
    description:
      'Maintain a persistent record of transaction analysis events.',
  },
]

function Landing() {
  const navigate = useNavigate()
  const [launching, setLaunching] = useState(false)

  // All platform entry buttons use the same transition.

const handleEnter = () => {
  if (launching) return

  setLaunching(true)

  window.setTimeout(() => {
    navigate('/login')
  }, 2200)
}


  return (
    <div className="landing-page">

      {/* =================================================
          CINEMATIC INTRODUCTION
      ================================================= */}

      <section className="landing-hero">

        {/* Interactive 3D environment */}
        <div className="landing-scene">
          <AnimatedBackground
            transitionActive={launching}
          />
        </div>

        <div className="landing-vignette" />

        {/* Cinematic launch overlay */}


<AnimatePresence>
  {launching && (
    <motion.div
      className="launch-transition"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* Atmospheric background */}
      <motion.div
        className="arrival-atmosphere"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
      />

      {/* Outer mechanical rings */}
      <motion.div
        className="arrival-ring arrival-ring-outer"
        initial={{ scale: 0.25, rotate: -45, opacity: 0 }}
        animate={{ scale: 1.4, rotate: 135, opacity: 1 }}
        transition={{ duration: 2, ease: 'easeInOut' }}
      />

      <motion.div
        className="arrival-ring arrival-ring-middle"
        initial={{ scale: 0.3, rotate: 70, opacity: 0 }}
        animate={{ scale: 1.15, rotate: -110, opacity: 1 }}
        transition={{ duration: 1.8, ease: 'easeInOut' }}
      />

      {/* Eight moving precision blades */}
      <motion.div
        className="arrival-machine"
        initial={{ scale: 0.4, opacity: 0, rotate: -30 }}
        animate={{
          scale: [0.4, 1.05, 1.2],
          opacity: 1,
          rotate: 330,
        }}
        transition={{ duration: 1.9, ease: 'easeInOut' }}
      >
        {Array.from({ length: 8 }, (_, i) => (
          <span
            key={i}
            className="arrival-blade"
            style={{ '--angle': `${i * 45}deg` }}
          />
        ))}

        <div className="arrival-jewel">
          <div />
        </div>
      </motion.div>

      {/* Energy wave */}
      <motion.div
        className="arrival-wave"
        initial={{ scaleX: 0, opacity: 0 }}
        animate={{
          scaleX: [0, 1, 1.4],
          opacity: [0, 1, 0],
        }}
        transition={{ duration: 1.5, delay: 0.35 }}
      />

      {/* Vertical light column */}
      <motion.div
        className="arrival-beam"
        initial={{ scaleY: 0, opacity: 0 }}
        animate={{ scaleY: 1, opacity: [0, 1, 0.65] }}
        transition={{ duration: 1.3, delay: 0.3 }}
      />

      {/* Secure connection message */}
      <motion.div
        className="arrival-message"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45, duration: 0.65 }}
      >
        <span>SRIVASTAV GROUP · K.A.C TECHNOLOGIES</span>
        <strong>Intelligence activated.</strong>
        <small>ENTERING FRAUDSHIELD ENVIRONMENT</small>

        <div className="arrival-progress">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.8, ease: 'easeInOut' }}
          />
        </div>
      </motion.div>
    </motion.div>
  )}
</AnimatePresence>



        {/* Navigation */}
        <header className="landing-nav">

          <Link to="/" aria-label="Srivastav Group home">
  <BrandHierarchy />
</Link>

          <div className="landing-nav-right">

            <span className="landing-system">
              <i />
              INTELLIGENCE SYSTEM
            </span>

            <button
              type="button"
              className="nav-launch"
              onClick={handleEnter}
              disabled={launching}
            >
              Launch platform
              <ArrowUpRight size={15} />
            </button>

          </div>
        </header>

        {/* Main hero */}
        <div className="landing-main">

          <motion.div
            className="landing-copy"
            initial={{
              opacity: 0,
              x: -28,
            }}
            animate={{
              opacity: 1,
              x: 0,
            }}
            transition={{
              duration: 0.9,
              delay: 0.3,
            }}
          >

            <div className="landing-kicker">
              <span />
              FINANCIAL SECURITY / INTELLIGENCE
            </div>

            <h1>
              See risk
              <br />
              <span>before it moves.</span>
            </h1>

            <p className="landing-description">
              A transaction intelligence platform designed
              to evaluate risk signals, investigate
              suspicious activity and bring clarity to
              financial decisions.
            </p>

            {/* Main actions */}
            <div className="landing-actions">

              <button
                type="button"
                onClick={handleEnter}
                disabled={launching}
                className="landing-primary"
              >
                {launching
                  ? 'Entering intelligence...'
                  : 'Enter Intelligence'}

                <ArrowRight size={18} />
              </button>

              <a
                href="#platform"
                className="landing-secondary"
              >
                Explore platform
                <ArrowDown size={16} />
              </a>

            </div>

            {/* Platform capabilities */}
            <div className="landing-proof">

              <div>
                <ShieldCheck size={16} />
                <span>RISK ANALYSIS</span>
              </div>

              <div>
                <Activity size={16} />
                <span>TRANSACTION MONITORING</span>
              </div>

              <div>
                <Fingerprint size={16} />
                <span>AUDIT TRAIL</span>
              </div>

            </div>

          </motion.div>

          {/* 3D scene caption */}
          <motion.div
            className="landing-scene-label"
            initial={{
              opacity: 0,
              y: 12,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: 1,
              delay: 1,
            }}
          >
            <span>FIG. 01</span>
            <span>SECURITY NETWORK VISUALIZATION</span>
          </motion.div>

        </div>

        {/* Scroll indicator */}
        <a
          href="#platform"
          className="landing-scroll"
        >
          <span>SCROLL TO EXPLORE</span>
          <ArrowDown size={14} />
        </a>

        <div className="landing-coordinate">
          FS / 001 — INTELLIGENCE ENVIRONMENT
        </div>

      </section>

      {/* =================================================
          PLATFORM EXPLORATION SECTION
      ================================================= */}

      <section
        className="landing-features"
        id="platform"
      >

        <div className="features-heading">

          <div className="landing-kicker">
            <span />
            THE PLATFORM
          </div>

          <h2>
            More than a dashboard.
            <br />
            <span>Built for investigation.</span>
          </h2>

          <p>
            Explore the key capabilities behind the
            FraudShield transaction risk workflow.
          </p>

        </div>

        {/* Feature cards */}
        <div className="feature-grid">

          {features.map((feature, index) => {
            const Icon = feature.icon

            return (
              <motion.article
                key={feature.number}
                className="feature-card"
                initial={{
                  opacity: 0,
                  y: 30,
                }}
                whileInView={{
                  opacity: 1,
                  y: 0,
                }}
                viewport={{
                  once: true,
                  amount: 0.3,
                }}
                transition={{
                  duration: 0.55,
                  delay: index * 0.12,
                }}
                whileHover={{
                  y: -7,
                }}
              >

                <div className="feature-card-top">
                  <span>{feature.number}</span>
                  <Icon size={21} />
                </div>

                <h3>{feature.title}</h3>

                <p>{feature.description}</p>

                <div className="feature-line" />

              </motion.article>
            )
          })}

        </div>

        {/* Final entry action */}
        <div className="features-bottom">

          <span>READY TO INVESTIGATE?</span>

          <button
            type="button"
            className="features-launch"
            onClick={handleEnter}
            disabled={launching}
          >
            Open FraudShield
            <ArrowUpRight size={17} />
          </button>

        </div>

      </section>

    </div>
  )
}

export default Landing
