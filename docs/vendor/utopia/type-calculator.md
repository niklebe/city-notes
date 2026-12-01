<!-- Source: https://utopia.fyi/type/calculator -->
<!-- Fetched: 2026-12-01 -->

[](/)

  * [Type](/type/calculator?c=360,18,1.2,1240,20,1.25,5,2,&s=0.75%7C0.5%7C0.25,1.5%7C2%7C3%7C4%7C6,s-l&g=s,l,xl,12)
  * [Space](/space/calculator?c=360,18,1.2,1240,20,1.25,5,2,&s=0.75%7C0.5%7C0.25,1.5%7C2%7C3%7C4%7C6,s-l&g=s,l,xl,12)
  * [Grid](/grid/calculator?c=360,18,1.2,1240,20,1.25,5,2,&s=0.75%7C0.5%7C0.25,1.5%7C2%7C3%7C4%7C6,s-l&g=s,l,xl,12)
  * [Clamp](/clamp/calculator?a=360,1240)
  * [Blog](/blog)
  * [Showcase](/showcase)
  * [Merch](http://utopiafyi.teemill.com/)



# Fluid type scale calculator

Min viewport

Width 

Font size 

Type scale 1.067  1.125  1.2  1.25  1.333  1.414  1.5  1.618  1.667  1.778  1.875  2  Custom Minor Third

Max viewport

Width 

Font size 

Type scale 1.067  1.125  1.2  1.25  1.333  1.414  1.5  1.618  1.667  1.778  1.875  2  Custom Major Third

## Calculated font sizes

This table lists font size values in px for your type scales at the min and max viewport widths entered above. 

Insert a **viewport width** to show values at a given point on your scale between min and max. This can be useful if you need to design a mockup for a particular device size. 

Add a **_scale step_** to extend your scale up or down. 

Table  Graph  Visualiser 

## CSS Generator

CSS SCSS PostCSS

### Configuration options

Method

Clamp CSS locks

Relative to

Viewport Container

Prefix

Include comments

### Code

Copy 
    
    
    /* @link https://utopia.fyi/type/calculator?c=360,18,1.2,1240,20,1.25,5,2,&s;=0.75|0.5|0.25,1.5|2|3|4|6,s-l&g;=s,l,xl,12 */
    
    :root {
      --step--2: clamp(0.7813rem, 0.7736rem + 0.0341vw, 0.8rem);
      --step--1: clamp(0.9375rem, 0.9119rem + 0.1136vw, 1rem);
      --step-0: clamp(1.125rem, 1.0739rem + 0.2273vw, 1.25rem);
      --step-1: clamp(1.35rem, 1.2631rem + 0.3864vw, 1.5625rem);
      --step-2: clamp(1.62rem, 1.4837rem + 0.6057vw, 1.9531rem);
      --step-3: clamp(1.944rem, 1.7405rem + 0.9044vw, 2.4414rem);
      --step-4: clamp(2.3328rem, 2.0387rem + 1.3072vw, 3.0518rem);
      --step-5: clamp(2.7994rem, 2.384rem + 1.8461vw, 3.8147rem);
    }

Created by [James Gilyead](https://www.hustlersquad.net/) & [Trys Mudford](https://www.trysmudford.com)

Supported by

[Clearleft ](https://clearleft.com)
