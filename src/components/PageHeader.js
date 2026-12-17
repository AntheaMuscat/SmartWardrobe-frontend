// Shared page header: a full-width violet band with the title and a short intro
// on the left and actions on the right. With overlap (the default), the content
// that follows sits slightly over the band's lower edge.
function PageHeader({ title, intro, children, overlap = true }) {
   return (
      <div className={`sw-page-header${overlap ? " sw-overlap" : ""}`}>
         <div>
            <h1 className="sw-page-title">{title}</h1>
            {intro && <p className="sw-page-intro">{intro}</p>}
         </div>
         {children && <div className="sw-page-actions">{children}</div>}
      </div>
   );
}

export default PageHeader;
