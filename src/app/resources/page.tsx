// src/app/resources/page.tsx
import PageHeader from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { LifeBuoy, Phone, Shield, Ambulance, HeartHandshake } from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

const resources = [
    {
        category: "General Emergency",
        icon: Shield,
        items: [
            { name: "SAPS (Nationwide)", number: "10111" },
            { name: "National Emergency Number", number: "112" },
        ]
    },
    {
        category: "Medical Emergencies",
        icon: Ambulance,
        items: [
            { name: "Netcare 911", number: "082 911" },
            { name: "ER24", number: "084 124" },
            { name: "Provincial Ambulance (varies)", number: "10177" },
        ]
    },
    {
        category: "GBV & Support Helplines",
        icon: HeartHandshake,
        items: [
            { name: "GBV Command Centre", number: "0800 150 150" },
            { name: "SADAG Mental Health Line", number: "011 234 4837" },
            { name: "Lifeline Southern Africa", number: "0861 322 322" },
            { name: "Childline South Africa", number: "0800 055 555" },
        ]
    }
]

export default function ResourcesPage() {
    return (
        <div className="flex flex-col min-h-screen bg-background">
            <PageHeader />
            <main className="flex-grow container mx-auto px-4 py-8">
                <div className="max-w-2xl mx-auto space-y-8">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <LifeBuoy />
                                Emergency Resource Hub
                            </CardTitle>
                            <CardDescription>
                                Quick access to important helplines and emergency services in South Africa.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Accordion type="single" collapsible className="w-full">
                                {resources.map((category, index) => (
                                <AccordionItem value={`item-${index}`} key={index}>
                                    <AccordionTrigger>
                                        <div className="flex items-center gap-3">
                                            <category.icon className="w-5 h-5 text-primary" />
                                            <span className="font-semibold">{category.category}</span>
                                        </div>
                                    </AccordionTrigger>
                                    <AccordionContent>
                                        <ul className="space-y-3 pt-2 pl-4">
                                          {category.items.map((item, itemIndex) => (
                                              <li key={itemIndex} className="flex items-center justify-between">
                                                  <span>{item.name}</span>
                                                  <a href={`tel:${item.number}`} className="flex items-center gap-2 font-mono text-primary font-bold hover:underline">
                                                    <Phone className="w-4 h-4"/>
                                                    {item.number}
                                                  </a>
                                              </li>
                                          ))}
                                        </ul>
                                    </AccordionContent>
                                </AccordionItem>
                                ))}
                            </Accordion>
                        </CardContent>
                    </Card>
                </div>
            </main>
        </div>
    );
}
