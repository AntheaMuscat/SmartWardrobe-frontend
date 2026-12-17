// Shared page header: title and a short intro on the left, actions on the right.
function PageHeader({ title, intro, children }) {
   return (
      <div className="sw-page-header">
         <div>
            <h1 className="sw-page-title">{title}</h1>
            {intro && <p className="sw-page-intro">{intro}</p>}
         </div>
         {children && <div className="sw-page-actions">{children}</div>}
      </div>
   );
}

export default PageHeader;
