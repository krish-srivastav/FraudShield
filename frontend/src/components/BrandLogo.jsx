
import { motion, useReducedMotion } from 'framer-motion'

const gold = '#D8B77C'
const ivoryGold = '#F1D9A8'
const blue = '#A9C9ED'
const blueLight = '#78AFFF'
const copper = '#DCA987'
const teal = '#65D3CB'

function OutlinePath({ d, color, delay = 0, width = 1.5 }) {
  const reduced = useReducedMotion()

  return (
    <motion.path
      d={d}
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      initial={reduced ? false : { pathLength: 0, opacity: 0 }}
      animate={{ pathLength: 1, opacity: 1 }}
      transition={{
        duration: 1.2,
        delay: reduced ? 0 : delay,
        ease: 'easeInOut',
      }}
    />
  )
}

/* SRIVASTAV — Kalpavriksha-inspired heritage tree */

function SrivastavMark() {
  const leaves = [
    'M90 65 C72 42 64 34 48 35 C51 51 68 60 90 65Z',
    'M90 65 C108 42 116 34 132 35 C129 51 112 60 90 65Z',
    'M90 76 C70 60 53 57 38 62 C48 78 66 82 90 76Z',
    'M90 76 C110 60 127 57 142 62 C132 78 114 82 90 76Z',
    'M90 44 C78 27 80 16 90 7 C100 16 102 27 90 44Z',
  ]

  return (
    <svg viewBox="0 0 180 135" className="identity-art"
      role="img" aria-label="Srivastav tree of life emblem">

      <OutlinePath
        d="M90 113 C87 86 91 53 90 25 M90 54 C73 40 63 37 48 35 M90 54 C107 40 117 37 132 35 M90 74 C70 59 53 58 38 62 M90 74 C110 59 127 58 142 62"
        color={gold}
        width={1.8}
      />

      {leaves.map((d, i) => (
        <OutlinePath
          key={i}
          d={d}
          color={ivoryGold}
          delay={0.2 + i * 0.12}
          width={1.5}
        />
      ))}

      <OutlinePath
        d="M90 105 C78 115 68 124 51 130 M90 105 C102 115 112 124 129 130 M90 110 C83 121 81 128 80 132 M90 110 C97 121 99 128 100 132 M23 133 H157"
        color={gold}
        delay={0.65}
      />
    </svg>
  )
}

/* K.A.C — architectural and engineering geometry */

function KacMark() {
  return (
    <svg viewBox="0 0 180 135" className="identity-art"
      role="img" aria-label="KAC architectural technology emblem">

      <OutlinePath
        d="M90 7 L149 38 V98 L90 129 L31 98 V38Z"
        color={blue}
        width={1.7}
      />

      <OutlinePath
        d="M90 19 L134 44 V91 L90 115 L46 91 V44Z"
        color={blueLight}
        delay={0.15}
      />

      <OutlinePath
        d="M90 19 L119 67 L90 115 L61 67Z"
        color={blue}
        delay={0.3}
        width={1.7}
      />

      <OutlinePath
        d="M31 38 L90 67 L149 38 M31 98 L90 67 L149 98 M90 7 V129"
        color={blueLight}
        delay={0.45}
      />

      <OutlinePath
        d="M46 44 H66 M114 44 H134 M46 91 H66 M114 91 H134"
        color={blue}
        delay={0.6}
      />

      <OutlinePath
        d="M90 56 L101 67 L90 78 L79 67Z"
        color={blueLight}
        delay={0.8}
        width={1.8}
      />

      <circle cx="90" cy="67" r="3" fill={blueLight}/>
    </svg>
  )
}

/* FRAUDSHIELD — Garuda-inspired vigilance and flight */

function FraudShieldMark() {
  return (
    <svg viewBox="0 0 190 135" className="identity-art"
      role="img" aria-label="FraudShield Garuda-inspired wing emblem">

      {/* Sweeping wing */}
      <OutlinePath
        d="M13 83 C38 60 61 27 104 17 C129 11 148 20 168 38"
        color={copper}
        width={2}
      />

      {/* Layered feathers */}
      <OutlinePath
        d="M19 88 C47 70 72 45 106 32 C127 25 145 33 160 47 M28 96 C57 80 79 57 111 48 C132 42 147 51 158 61 M42 104 C66 91 87 73 115 65 C134 60 146 68 153 77"
        color={copper}
        delay={0.2}
      />

      {/* Head and neck */}
      <OutlinePath
        d="M91 82 C107 72 108 57 119 45 C130 35 147 36 156 46 C147 50 141 55 137 62 C151 60 165 65 177 74 L158 76 C149 89 133 91 119 88 C108 87 100 94 92 101"
        color={ivoryGold}
        delay={0.4}
        width={1.8}
      />

      {/* Beak */}
      <OutlinePath
        d="M154 47 L179 43 L164 55"
        color={copper}
        delay={0.6}
      />

      {/* Vigilance eye */}
      <motion.circle
        cx="143"
        cy="47"
        r="4"
        fill="none"
        stroke={teal}
        strokeWidth="1.5"
        animate={{ opacity: [0.55, 1, 0.55] }}
        transition={{ duration: 2.5, repeat: Infinity }}
      />

      <circle cx="143" cy="47" r="1.3" fill={teal}/>

      {/* Direction of flight */}
      <OutlinePath
        d="M8 111 C39 109 64 104 92 100 M51 127 C67 120 79 112 91 105"
        color={teal}
        delay={0.8}
      />

      <OutlinePath
        d="M91 101 L101 96"
        color={copper}
        delay={1}
      />
    </svg>
  )
}

/* Shared outline emblem wrapper */

function IdentityEmblem({ children, type }) {
  const reduced = useReducedMotion()

  return (
    <motion.div
      className={`identity-emblem identity-emblem-${type}`}
      initial={reduced ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={reduced ? {} : { y: -3, rotateY: 5 }}
      transition={{ duration: 0.65 }}
    >
      {children}
    </motion.div>
  )
}

/* NAMED EXPORT — used by Landing.jsx */

export function BrandHierarchy() {
  return (
    <div className="brand-hierarchy identity-hierarchy">

      <div className="identity-unit identity-parent">
        <IdentityEmblem type="parent">
          <SrivastavMark />
        </IdentityEmblem>

        <div className="identity-copy">
          <div className="identity-name">SRIVASTAV</div>
          <div className="identity-second-line">GROUP</div>
          <div className="identity-descriptor">
            PARENT ORGANISATION
          </div>
        </div>
      </div>

      <div className="identity-separator"/>

      <div className="identity-unit identity-company">
        <IdentityEmblem type="company">
          <KacMark />
        </IdentityEmblem>

        <div className="identity-copy">
          <div className="identity-name">K.A.C</div>
          <div className="identity-second-line">TECHNOLOGIES</div>
          <div className="identity-descriptor">
            TECHNOLOGY BRANCH
          </div>
        </div>
      </div>

      <div className="identity-separator"/>

      <div className="identity-unit identity-product">
        <IdentityEmblem type="product">
          <FraudShieldMark />
        </IdentityEmblem>

        <div className="identity-copy">
          <div className="identity-name">FRAUDSHIELD</div>
          <div className="identity-descriptor">
            FINANCIAL INTELLIGENCE
          </div>
        </div>
      </div>

    </div>
  )
}

/* DEFAULT EXPORT — used by Sidebar.jsx */

function BrandLogo({ compact = false }) {
  return (
    <div className={`fs-product-lockup ${compact ? 'compact' : ''}`}>
      <IdentityEmblem type="product">
        <FraudShieldMark />
      </IdentityEmblem>

      <div className="fs-product-copy">
        <div className="fs-parent-label">
          SRIVASTAV / K.A.C
        </div>

        <div className="fs-product-name">
          FRAUD<span>SHIELD</span>
        </div>

        <div className="fs-product-tagline">
          FINANCIAL INTELLIGENCE
        </div>
      </div>
    </div>
  )
}

export default BrandLogo
