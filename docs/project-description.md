# Doky: project description

## What Doky is

Doky is an open source, long-term project: a health record that runs on your own hardware, gathers your health data and documents from wherever they live, and helps you understand them with an AI that also runs locally.

You install it once, at home or in your organization. It becomes the place where your health history lives: lab results, visit notes, discharge letters, measurements from a watch, notes you write yourself. Any device you own can then ask it for what it needs, from a laptop to a small screen on the kitchen wall.

Nothing leaves your hardware: the database, the documents and the AI models all run locally. Health data is the most personal data there is, and you should not have to hand it to a cloud service to make sense of it.

## Why now: small models are getting good

Doky is built on one bet: **small language models keep getting better**. Each year, models that fit on an ordinary computer do what only large cloud models could do a year or two before: read a document, answer from it, extract a lab value, summarize a history.

Today a local model on a laptop is slow and sometimes clumsy: our first chat answers in 30 to 70 seconds on a CPU, and the model does not always follow instructions. Doky is designed so that this improves without rewriting anything:

- the model is a setting, not a dependency: a better model is one line in a configuration file;
- the data, the formats and the rules around them (who owns what, who can see what, where each piece came from) do not depend on the model;
- what the model must not get wrong, such as numbers and dates, is computed by code from structured data, and the model explains it.

The infrastructure is the long-term part. The models will keep arriving.

## The problem

Health data is scattered. Lab results sit in one portal, visit notes in another, prescriptions in a third, heart rate and steps on a watch, and personal notes nowhere at all. Each place shows its own slice, in its own format, and none of them answers simple questions such as "how has my cholesterol changed over the last three years?" or "what did the doctor say at my last visit about my blood pressure?"

In many countries there is no way for a person to pull their own records into an app of their choice. In Sweden, for example, 1177 lets you read your journal and download it as PDF, but offers no API for patients. So the first sources are the ones people can actually get: documents they download and upload themselves.

Doky brings it all together in one place, in one standard format, under the control of the person it belongs to.

## The idea: local infrastructure, many small clients

Doky is not a single app. It is **infrastructure you host**, with clients around it.

```
                ┌───────────────────────────────┐
                │  Doky, on your own hardware   │
                │  database · documents · model │
                └──────────────┬────────────────┘
                               │ API (GraphQL + a few HTTP routes)
         ┌─────────────┬───────┴──────┬──────────────────┐
     web app on    phone on the    Raspberry Pi with   a script or
     a laptop      home network    a small screen      another tool
```

- **The server** keeps the data, the original documents and the local model. It can run on a desktop, a home server or a small office machine.
- **Clients can be small.** A Raspberry Pi showing a child's vaccination calendar or the latest blood pressure readings does not need the whole record, and does not have the memory or bandwidth for it.
- **That is why the read API is GraphQL.** A client asks for exactly the fields it shows and nothing more: the device on the wall asks for three values, the full web app asks for the complete history. Less data travels, small devices stay fast, and each client only receives what it needs. The schema is generated from the database, so every new kind of data is available to every client without writing a new endpoint.
- **Actions with logic** (uploading a document, chatting with the agent, syncing a source) go through a small typed API next to GraphQL, because they do more than read rows.

## Who it is for

- **First, one person** who wants to see and understand their own health history.
- **Then, a family:** a parent who manages their own data and their children's, or a couple who share part of their data with each other.
- **Later, a small practice or a larger organization,** such as a private clinic or a care home. Doky is not designed for hospitals, but nothing in it prevents that future.

## How it works

### Organizations and members

Doky is organized around **organizations**: a person alone, a family, a company, a private practice.

An organization has **members**. Each member is a person whose health data Doky keeps. A member does not need to log in: a child can be a member whose data a parent manages.

People who log in are **users**. A user is linked to the member they are.

### Sources

Each member has one or more **sources**, the places their data comes from:

| Source | What it brings |
|---|---|
| Uploaded documents (PDF) | Journal notes, lab reports, letters, downloaded from portals such as 1177 |
| A FHIR server (a personal health record, where one exists) | Conditions, observations, medications, documents |
| A smartwatch or other device | Measurements such as heart rate and steps |
| The Doky agent | Notes the agent writes and saves for the member |

Every source, whatever it is, is stored in the same format, based on **FHIR R4**, the international standard for exchanging health data. This is what lets Doky put everything side by side, and what makes the data portable: it can be exported to any other system that speaks FHIR.

The original data is kept unchanged, and Doky always knows where each piece came from. A note written by the agent is never confused with a clinical result from a hospital, and a value extracted by a model from a PDF is never confused with a value the hospital sent as data.

### Roles and sharing

Inside an organization there are two roles:

- **Admin:** decides who can see what, and whose data.
- **Member:** sees their own data, plus whatever the admin has shared with them.

Sharing can be precise: a member can be allowed to see another member's lab results without seeing their documents, for example. These rules are enforced by the database itself, so no client and no agent can bypass them.

## Where we are: the MVP

The first version, built for the Swedish market, focuses on one flow:

1. Download your documents as PDF from the places that keep them (e.g. 1177).
2. Upload them to Doky. Each one is stored as a FHIR `DocumentReference`, with the original file kept unchanged.
3. Doky splits the text into passages and indexes them for search, locally.
4. Ask questions in a chat. A local model answers only from your documents, and every answer shows the documents and pages it was based on, with a link to open them.

The MVP serves one person, but it is built for several members from the start, so going from one person to a family never means rebuilding.

## What comes later

- **Documents without text:** OCR for scanned PDFs and documents exported as images.
- **Structured data from documents:** lab values extracted as FHIR `Observation`s, confirmed by the person before they are saved, so questions about trends are answered by code, not guessed.
- **A documents page and dashboards** built on the GraphQL API.
- **More sources:** FHIR servers where they exist, smartwatches and other devices.
- **Agent notes** saved as part of the health record.
- **Login and sharing** for families, with access rules enforced by the database.
- **Small clients:** examples for a phone and a Raspberry Pi, to show how little a client needs.
- **Better models as they arrive,** measured on the same test documents before they replace the current one.

## A project built by a community

Doky can only become what it should be if many people build it together. No single person has every piece of knowledge it needs: health data standards, local AI, databases, security, design for people who are ill or old, the rules of each country's health system.

The project is meant to be a place where people help each other:

- **People who use it** say what they need, what is confusing, which documents do not work. A failing PDF from a portal is as valuable as a pull request.
- **Developers** add sources, clients, languages and features. The code is organized by feature, and every important decision is written down with its reasons and alternatives, so newcomers can understand why things are as they are, not only how.
- **People who know a health system** (a country's portals, its document formats, its laws) help Doky work there.
- **People who test models** compare new small models on shared, synthetic test documents, and share the results, so everyone can choose the best model for their hardware.
- **People who host it** for their family or their practice share how they did it, on which hardware, and what they learned.

Some rules keep this healthy:

- **Real health data is never shared** in issues, tests or discussions. Examples and tests use synthetic documents.
- **Decisions are written down** (architecture decision records) and discussed in the open.
- **Local only:** the models run on the owner's hardware, never in the cloud. When the hardware is too slow, the answer is better local hardware (e.g. a machine with a GPU on the home network) or a smaller, better model, not a cloud model.

## License

MIT, see [LICENSE](../LICENSE).
