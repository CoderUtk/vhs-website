import { Link } from 'react-router-dom';

export default function SmartLink({ to, children, ...rest }) {
  const target = (to || '').trim();
  if (/^(https?:|mailto:)/i.test(target)) {
    return (
      <a href={target} target="_blank" rel="noopener noreferrer" {...rest}>
        {children}
      </a>
    );
  }
  if (!target) {
    return <span {...rest}>{children}</span>;
  }
  return (
    <Link to={target} {...rest}>
      {children}
    </Link>
  );
}
