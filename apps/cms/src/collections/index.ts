import { Article } from './Article'
import { Author } from './Author'
import { CaseStudy } from './CaseStudy'
import { Client } from './Client'
import { Industry } from './Industry'
import { Media } from './Media'
import { NavItem } from './NavItem'
import { Page } from './Page'
import { Service } from './Service'
import { ServiceCategory } from './ServiceCategory'
import { ServiceOffer } from './ServiceOffer'
import { SharedBlock } from './SharedBlock'
import { SiteSettings } from './SiteSettings'
import { Technology } from './Technology'
import { Testimonial } from './Testimonial'
import { Users } from './Users'
import { ADMIN_ORDER, withAdminMeta } from './adminMeta'

/** Every collection registered with Payload. The audit-coverage test iterates this list: a collection without audit hooks fails CI. */
const registered = [
  Users,
  ServiceCategory,
  Service,
  ServiceOffer,
  Industry,
  Technology,
  Client,
  Author,
  CaseStudy,
  Testimonial,
  Article,
  Page,
  NavItem,
  SharedBlock,
  Media,
  SiteSettings,
]

export const collections = [...registered]
  .sort((a, b) => ADMIN_ORDER.indexOf(a.slug) - ADMIN_ORDER.indexOf(b.slug))
  .map(withAdminMeta)
