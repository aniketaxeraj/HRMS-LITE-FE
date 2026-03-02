import clsx from 'clsx';

interface BadgeProps {
    label: string;
    variant: 'success' | 'danger' | 'info' | 'default';
}

const variantMap = {
    success: 'bg-green-100 text-green-700',
    danger: 'bg-red-100 text-red-700',
    info: 'bg-blue-100 text-blue-700',
    default: 'bg-gray-100 text-gray-700',
};

export default function Badge({ label, variant }: BadgeProps) {
    return (
        <span className={clsx('px-2.5 py-1 rounded-full text-xs font-medium', variantMap[variant])}>
            {label}
        </span>
    );
}
