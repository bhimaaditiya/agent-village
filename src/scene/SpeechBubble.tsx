import { AnimatePresence, motion } from 'framer-motion'
import { Html } from '@react-three/drei'
import { useVillage, SpeechBubble as BubbleData } from '../state/villageStore'

interface Props {
  agentId: string
}

/**
 * Speech bubble for a single agent, drawn as DOM via Drei <Html>.
 * Mounted as a child of the Agent group so it follows the mesh in world space.
 */
export function AgentSpeechBubble({ agentId }: Props) {
  const bubble = useVillage(s => s.bubbles.find(b => b.agentId === agentId))

  return (
    <Html
      position={[0, 2.4, 0]}
      center
      style={{ pointerEvents: 'none', userSelect: 'none' }}
      occlude={false}
      zIndexRange={[16777271, 16777272]}
    >
      <AnimatePresence mode="wait">
        {bubble && <BubbleBody key={bubble.id} bubble={bubble} />}
      </AnimatePresence>
    </Html>
  )
}

function BubbleBody({ bubble }: { bubble: BubbleData }) {
  const isUrgent = bubble.priority === 'urgent'
  const isHigh = bubble.priority === 'high'
  const ringClass = isUrgent
    ? 'ring-2 ring-red-400 animate-pulse'
    : isHigh
      ? 'ring-2 ring-amber-300'
      : ''

  return (
    <motion.div
      initial={{ opacity: 0, y: 6, scale: 0.86 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -6, scale: 0.86 }}
      transition={{ type: 'spring', stiffness: 320, damping: 22 }}
      style={{
        background: 'rgba(255, 255, 255, 0.96)',
        color: '#1a1a1e',
        padding: '6px 12px',
        borderRadius: '14px',
        boxShadow: '0 4px 14px rgba(0,0,0,0.35)',
        fontSize: '13px',
        fontWeight: 500,
        fontFamily: 'ui-sans-serif, system-ui, -apple-system, sans-serif',
        whiteSpace: 'nowrap',
        position: 'relative',
        maxWidth: '300px',
      }}
      className={ringClass}
    >
      {bubble.emoji && <span style={{ marginRight: bubble.text ? 6 : 0 }}>{bubble.emoji}</span>}
      {bubble.text && <span>{truncate(bubble.text, 40)}</span>}
      {/* tail */}
      <span
        style={{
          position: 'absolute',
          bottom: '-5px',
          left: '50%',
          transform: 'translateX(-50%) rotate(45deg)',
          width: '10px',
          height: '10px',
          background: 'rgba(255, 255, 255, 0.96)',
        }}
      />
    </motion.div>
  )
}

function truncate(s: string, n: number): string {
  return s.length <= n ? s : s.slice(0, n - 1) + '…'
}
