import { motion } from 'framer-motion';

const Loader = ({ size = 'md' }) => {
  const sizes = {
    sm: 'w-6 h-6',
    md: 'w-10 h-10',
    lg: 'w-16 h-16',
  };

  return (
    <div className="flex justify-center items-center py-8">
      <motion.div
        className={`${sizes[size]} border-3 border-gray-200 border-t-amber-600 rounded-full`}
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
      />
    </div>
  );
};

export const SkeletonCard = () => (
  <div className="bg-white dark:bg-zinc-900 rounded-2xl overflow-hidden">
    <div className="aspect-square bg-gray-200 dark:bg-zinc-800 animate-pulse" />
    <div className="p-4 space-y-3">
      <div className="h-3 bg-gray-200 dark:bg-zinc-800 rounded w-1/3 animate-pulse" />
      <div className="h-5 bg-gray-200 dark:bg-zinc-800 rounded w-3/4 animate-pulse" />
      <div className="flex justify-between">
        <div className="h-6 bg-gray-200 dark:bg-zinc-800 rounded w-1/4 animate-pulse" />
        <div className="h-4 bg-gray-200 dark:bg-zinc-800 rounded w-1/4 animate-pulse" />
      </div>
    </div>
  </div>
);

export default Loader;