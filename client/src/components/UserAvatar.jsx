import { useState } from 'react';
import { UserCircleIcon } from '@heroicons/react/24/outline';

export default function UserAvatar({ user, className }) {
  const [failedPicture, setFailedPicture] = useState(null);
  const picture = user?.picture;

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center ${className}`}
      role="img"
      aria-label={`${user?.name || 'User'} profile`}
    >
      <UserCircleIcon className="h-full w-full text-gray-400" aria-hidden="true" />
      {picture && picture !== failedPicture && (
        <img
          src={picture}
          alt=""
          className="absolute inset-0 h-full w-full rounded-full object-cover"
          onError={() => setFailedPicture(picture)}
        />
      )}
    </span>
  );
}
