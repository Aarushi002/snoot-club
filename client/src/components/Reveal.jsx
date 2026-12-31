import { motion } from 'motion/react';

// Fade-and-rise once the block scrolls into view.
export default function Reveal({ as = 'div', delay = 0, y = 28, children, ...rest }) {
  const Tag = motion[as];
  return (
    <Tag
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ type: 'spring', stiffness: 120, damping: 18, delay }}
      {...rest}
    >
      {children}
    </Tag>
  );
}
