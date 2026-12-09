import { Author } from './Author'
import { Client } from './Client'
import { Industry } from './Industry'
import { Service } from './Service'
import { ServiceCategory } from './ServiceCategory'
import { ServiceOffer } from './ServiceOffer'
import { Technology } from './Technology'
import { Users } from './Users'

/** Every collection registered with Payload. The audit-coverage test iterates this list: a collection without audit hooks fails CI. */
export const collections = [Users, ServiceCategory, Service, ServiceOffer, Industry, Technology, Client, Author]
